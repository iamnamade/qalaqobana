/* eslint-disable */
// Temporary Phase 1 smoke test: drives a full 2-round game via the API.
const BASE = "http://localhost:3000";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  const body = await res.json().catch(() => null);
  return { status: res.status, body };
}

function check(label, condition, detail = "") {
  const icon = condition ? "PASS" : "FAIL";
  console.log(`[${icon}] ${label}${detail ? ` — ${detail}` : ""}`);
  if (!condition) process.exitCode = 1;
}

async function main() {
  // 1. Create room + join second player
  const created = await api("/api/rooms", {
    method: "POST",
    body: JSON.stringify({
      playerName: "ლუკა",
      maxPlayers: 4,
      rounds: 2,
      visibility: "private",
      categories: ["სახელი", "გვარი", "ქალაქი", "მცენარე", "ცხოველი"],
    }),
  });
  check("create room", created.status === 201, `status=${created.status}`);
  const roomCode = created.body?.room?.code;
  const hostId = created.body?.player?.id;
  check("room code returned", Boolean(roomCode), roomCode ?? "");

  const joined = await api(`/api/rooms/${roomCode}/join`, {
    method: "POST",
    body: JSON.stringify({ playerName: "ნიკა" }),
  });
  check("join room", joined.status === 200, `status=${joined.status}`);
  const guestId = joined.body?.player?.id;

  // 2. Start game
  const started = await api(`/api/rooms/${roomCode}/start`, {
    method: "POST",
    body: JSON.stringify({ playerId: hostId }),
  });
  check("start game", started.status === 200, `status=${started.status}`);
  let room = started.body?.room;
  check("initial phase answering", room?.gameState?.phase === "answering");
  check("roundEndsAt ~90s out", typeof room?.gameState?.roundEndsAt === "number");

  const letter = room.gameState.currentLetter;
  console.log(`  letter = "${letter}"`);

  function makeAnswers(pid, uniqueSuffix, duplicateSuffix) {
    const map = {};
    for (const cat of room.settings.categories) {
      map[cat] = `${letter}${pid === hostId ? uniqueSuffix : duplicateSuffix}`;
    }
    return map;
  }

  // 3. Both submit (host unique, guest duplicates host)
  const s1 = await api(`/api/rooms/${roomCode}/answers`, {
    method: "POST",
    body: JSON.stringify({ playerId: hostId, answers: makeAnswers(hostId, "ააა", "ბბბ") }),
  });
  check("host submit", s1.status === 200, `status=${s1.status}`);
  const s2 = await api(`/api/rooms/${roomCode}/answers`, {
    method: "POST",
    body: JSON.stringify({ playerId: guestId, answers: makeAnswers(guestId, "ბბბ", "ბბბ") }),
  });
  check("guest submit", s2.status === 200, `status=${s2.status}`);

  // 4. Guest presses STOP -> 5s buffer
  const stop = await api(`/api/rooms/${roomCode}/stop`, {
    method: "POST",
    body: JSON.stringify({ playerId: guestId }),
  });
  check("stop triggered", stop.status === 200, `status=${stop.status}`);
  room = stop.body?.room;
  check(
    "phase stop-countdown",
    room?.gameState?.phase === "stop-countdown",
    room?.gameState?.phase ?? "",
  );
  check(
    "stopTriggeredBy is guest",
    room?.gameState?.stopTriggeredBy === guestId,
  );

  // 5. Late submission during buffer must be accepted (grace window)
  const late = await api(`/api/rooms/${roomCode}/answers`, {
    method: "POST",
    body: JSON.stringify({
      playerId: hostId,
      answers: makeAnswers(hostId, "ააა", "ვვვ"),
    }),
  });
  check("late edit during buffer accepted", late.status === 200, `status=${late.status}`);

  // 6. Wait out the buffer -> review
  console.log("  waiting 6s for stop countdown...");
  await sleep(6000);

  const review = await api(`/api/rooms/${roomCode}/authoritative`, { method: "GET" });
  room = review.body?.room;
  check(
    "phase review after buffer",
    room?.gameState?.phase === "review",
    room?.gameState?.phase ?? "",
  );

  // 7. Voting: reject guest's answers, approve host's
  for (const cat of room.settings.categories) {
    const v1 = await api(`/api/rooms/${roomCode}/vote`, {
      method: "POST",
      body: JSON.stringify({
        playerId: hostId,
        targetPlayerId: guestId,
        category: cat,
        approve: false,
      }),
    });
    check(`host rejects guest on "${cat}"`, v1.status === 200, `status=${v1.status}`);

    const v2 = await api(`/api/rooms/${roomCode}/vote`, {
      method: "POST",
      body: JSON.stringify({
        playerId: guestId,
        targetPlayerId: hostId,
        category: cat,
        approve: true,
      }),
    });
    check(`guest approves host on "${cat}"`, v2.status === 200, `status=${v2.status}`);
  }

  // 8. All votes in -> round finalized, next-round phase (host advances)
  const afterVotes = await api(`/api/rooms/${roomCode}/authoritative`, { method: "GET" });
  room = afterVotes.body?.room;
  check(
    "phase next-round after all votes",
    room?.gameState?.phase === "next-round",
    room?.gameState?.phase ?? "",
  );
  check("lastRoundResults present", Boolean(room?.lastRoundResults));

  const hostScoreRound = room.lastRoundResults?.roundScores?.[hostId] ?? -1;
  const guestScoreRound = room.lastRoundResults?.roundScores?.[guestId] ?? -1;
  check("host round score = 50 (5 cats x 10)", hostScoreRound === 50, `score=${hostScoreRound}`);
  check("guest round score = 0 (all rejected)", guestScoreRound === 0, `score=${guestScoreRound}`);
  check(
    "host total score = 50",
    room.gameState.scores[hostId] === 50,
    `total=${room.gameState.scores[hostId]}`,
  );

  const firstCat = room.settings.categories[0];
  const hostAnswer = room.lastRoundResults.byCategory[firstCat].find(
    (a) => a.playerId === hostId,
  );
  const guestAnswer = room.lastRoundResults.byCategory[firstCat].find(
    (a) => a.playerId === guestId,
  );
  check("host answer approved", hostAnswer?.isApproved === true);
  check("host answer scored 10", hostAnswer?.score === 10);
  check("guest answer rejected", guestAnswer?.isApproved === false);
  check("guest answer scored 0", guestAnswer?.score === 0);

  // 8b. Non-host must not be able to start the next round
  const guestNext = await api(`/api/rooms/${roomCode}/next-round`, {
    method: "POST",
    body: JSON.stringify({ playerId: guestId }),
  });
  check("non-host next-round rejected", guestNext.status === 403, `status=${guestNext.status}`);

  // 8c. Answers cannot be submitted while holding on the scoreboard
  const holdSubmit = await api(`/api/rooms/${roomCode}/answers`, {
    method: "POST",
    body: JSON.stringify({ playerId: hostId, answers: makeAnswers(hostId, "ააა", "ბბბ") }),
  });
  check("submit rejected during next-round hold", holdSubmit.status === 409, `status=${holdSubmit.status}`);

  // 9. Host clicks "Next Round" -> round 2 answering
  const nextRound = await api(`/api/rooms/${roomCode}/next-round`, {
    method: "POST",
    body: JSON.stringify({ playerId: hostId }),
  });
  check("host next-round", nextRound.status === 200, `status=${nextRound.status}`);
  room = nextRound.body?.room;
  check(
    "phase answering (round 2)",
    room?.gameState?.phase === "answering",
    room?.gameState?.phase ?? "",
  );
  check("round 2 of 2", room?.gameState?.currentRound === 2);
  check(
    "new letter drawn",
    room?.gameState?.currentLetter !== letter,
    `new=${room?.gameState?.currentLetter}`,
  );

  // 10. Round 2: both duplicate each other -> 5 pts each
  const letter2 = room.gameState.currentLetter;
  const dup = {};
  for (const cat of room.settings.categories) dup[cat] = `${letter2}დუპლიკატი`;
  const d1 = await api(`/api/rooms/${roomCode}/answers`, {
    method: "POST",
    body: JSON.stringify({ playerId: hostId, answers: dup }),
  });
  const dup2 = {};
  for (const cat of room.settings.categories) dup2[cat] = `${letter2}დუპლიკატი`;
  const d2 = await api(`/api/rooms/${roomCode}/answers`, {
    method: "POST",
    body: JSON.stringify({ playerId: guestId, answers: dup2 }),
  });
  check("round2 host submit", d1.status === 200);
  check("round2 guest submit", d2.status === 200);

  // 11. Host presses STOP
  const stop2 = await api(`/api/rooms/${roomCode}/stop`, {
    method: "POST",
    body: JSON.stringify({ playerId: hostId }),
  });
  check("round2 stop", stop2.status === 200);

  console.log("  waiting 6s for stop countdown...");
  await sleep(6000);

  // 12. Everyone approves everything
  const review2 = await api(`/api/rooms/${roomCode}/authoritative`, { method: "GET" });
  room = review2.body?.room;
  check(
    "round2 phase review",
    room?.gameState?.phase === "review",
    room?.gameState?.phase ?? "",
  );

  for (const cat of room.settings.categories) {
    await api(`/api/rooms/${roomCode}/vote`, {
      method: "POST",
      body: JSON.stringify({
        playerId: hostId,
        targetPlayerId: guestId,
        category: cat,
        approve: true,
      }),
    });
    const vr = await api(`/api/rooms/${roomCode}/vote`, {
      method: "POST",
      body: JSON.stringify({
        playerId: guestId,
        targetPlayerId: hostId,
        category: cat,
        approve: true,
      }),
    });
    check(`round2 votes on "${cat}"`, vr.status === 200);
  }

  const final = await api(`/api/rooms/${roomCode}/authoritative`, { method: "GET" });
  room = final.body?.room;
  check(
    "game-over after last round",
    room?.gameState?.phase === "game-over" && room?.status === "finished",
    `phase=${room?.gameState?.phase} status=${room?.status}`,
  );
  check("roundAnswers cleared", room.roundAnswers === null);

  const finalHost = room.gameState.scores[hostId] ?? -1;
  const finalGuest = room.gameState.scores[guestId] ?? -1;
  check("final host = 75 (50 + 25)", finalHost === 75, `score=${finalHost}`);
  check("final guest = 25 (0 + 25)", finalGuest === 25, `score=${finalGuest}`);

  console.log("\nSmoke test complete.");
}

main().catch((error) => {
  console.error("Smoke test crashed:", error);
  process.exitCode = 1;
});
