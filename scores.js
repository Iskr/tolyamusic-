// Keep each result until the database acknowledges its idempotent upsert.
window.TM_SCORES = (() => {
  const prefix = 'tm_pending_score_v1:';
  const week = 7 * 86400000;
  function enqueue(board, score, client) {
    const key = prefix + crypto.randomUUID();
    localStorage.setItem(key, JSON.stringify({day:board.day, game:board.game, score, client, format:board.format}));
    return key;
  }
  function pending(today, client) {
    const oldest = Date.parse(today + 'T00:00:00Z') - week;
    const entries = [];
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue;
      let result;
      try { result = JSON.parse(localStorage.getItem(key)); } catch {}
      if (!result || !Number.isInteger(result.score) || !Number.isFinite(Date.parse(result.day)) || Date.parse(result.day) < oldest) {
        localStorage.removeItem(key);
      } else if (result.game==='daily' && window.TM_DAILY && result.day>=window.TM_DAILY.RANK_FROM && result.format!==window.TM_DAILY.VERSION) {
        // Never submit a cached, old-format score to a new-format league day.
        continue;
      } else if (result.client === client) entries.push({key, result});
    }
    return entries;
  }
  async function send(game) {
    // Capture a snapshot. Callers that queued a score while another flush was
    // running take a fresh snapshot after it settles.
    const entries = pending(game.dateKey(), game.cid());
    for (const {key, result} of entries) {
      try {
        await game.rpc('submit_score', {p_game:result.game,p_day:result.day,p_score:result.score,p_client:result.client,p_nick:localStorage.getItem('tm_nick') || null});
        localStorage.removeItem(key);
      } catch (error) {
        // One stale game constraint must not block other valid games. A network
        // or service outage should only incur one timeout per pass.
        if (!error.status || error.status >= 500 || error.status === 401 || error.status === 403 || error.status === 429) break;
      }
    }
  }
  function waiting(board, game) {
    return pending(game.dateKey(), game.cid()).some(({result}) => result.game === board.game && result.day === board.day);
  }
  function flush(game) {
    const previous = game._sendingScores || Promise.resolve();
    game._sendingScores = previous.catch(()=>{}).then(()=>send(game));
    return game._sendingScores;
  }
  return {enqueue, flush, waiting};
})();
