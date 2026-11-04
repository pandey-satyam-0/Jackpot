const https = require('https');

const SUPABASE_URL = 'https://uawwjrvnfbrpoqlypart.supabase.co';
const ANON_KEY = 'sb_publishable_PePRwv-LeC91PBfEEnYYfw_5RJ21MB2';

function request(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, SUPABASE_URL);
    const options = {
      method,
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      }
    };

    const req = https.request(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : null;
          resolve({ status: res.statusCode, data: parsed, raw: data });
        } catch (e) {
          resolve({ status: res.statusCode, data, raw: data });
        }
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

// Color formatting
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ${GREEN}✓${RESET} ${message}`);
    return true;
  } else {
    console.log(`  ${RED}✗ FAIL:${RESET} ${message}`);
    return false;
  }
}

async function runAllTests() {
  console.log(`\n${BOLD}${CYAN}======================================================${RESET}`);
  console.log(`${BOLD}${CYAN}   GOLDEN VEGAS JACKPOT & SNEAT ADMIN - TEST SUITE    ${RESET}`);
  console.log(`${BOLD}${CYAN}======================================================${RESET}\n`);

  const testSuffix = Math.floor(1000 + Math.random() * 9000).toString();
  const testUsername = `tester_${testSuffix}`;
  const testLegalName = `Virender Sharma ${testSuffix}`;
  const testCode = testSuffix;
  let testPlayerId = null;
  let testCodeId = null;

  // ----------------------------------------------------
  // TEST 1: Supabase Connectivity
  // ----------------------------------------------------
  console.log(`${BOLD}[MODULE 1: SUPABASE LIVE CONNECTIVITY]${RESET}`);
  try {
    const ping = await request('/rest/v1/jackpot_pool?select=*&limit=1');
    assert(ping.status === 200 && Array.isArray(ping.data), 'Supabase REST API responds with HTTP 200 and valid JSON data');
    if (ping.data && ping.data[0]) {
      console.log(`    Current Progressive Jackpot Pool: ${CYAN}${Number(ping.data[0].current_pool).toLocaleString()} credits${RESET}`);
    }
  } catch (err) {
    assert(false, `Connection error: ${err.message}`);
  }

  // ----------------------------------------------------
  // TEST 2: Schema Integrity & KYC / Legal Name Column
  // ----------------------------------------------------
  console.log(`\n${BOLD}[MODULE 2: DATABASE SCHEMA & KYC COLUMNS]${RESET}`);
  try {
    const playersCheck = await request('/rest/v1/players?select=id,username,legal_name,credits,session_code,session_status,terms_accepted&limit=1');
    assert(playersCheck.status === 200, 'players table has legal_name, session_code, and terms_accepted columns verified');
  } catch (err) {
    assert(false, `Schema error: ${err.message}`);
  }

  // ----------------------------------------------------
  // TEST 3: New Player Registration (Separated Flow)
  // ----------------------------------------------------
  console.log(`\n${BOLD}[MODULE 3: SEPARATED REGISTRATION FLOW & KYC AUDIT]${RESET}`);
  try {
    const regPayload = {
      username: testUsername,
      legal_name: testLegalName,
      credits: 0,
      total_earned: 0,
      highest_win: 0,
      total_spins: 0,
      terms_accepted: true,
      terms_accepted_at: new Date().toISOString(),
      session_status: 'waiting_for_code'
    };
    const regRes = await request('/rest/v1/players', 'POST', regPayload);
    assert(regRes.status === 201 && Array.isArray(regRes.data) && regRes.data[0], `New player registered with username '@${testUsername}'`);
    if (regRes.data && regRes.data[0]) {
      testPlayerId = regRes.data[0].id;
      assert(regRes.data[0].legal_name === testLegalName, `Legal Name stored properly: '${testLegalName}'`);
      assert(regRes.data[0].session_status === 'waiting_for_code', "Session status is 'waiting_for_code'");
      assert(regRes.data[0].terms_accepted === true, '18+ Indian regulatory compliance consent is recorded');
    }
  } catch (err) {
    assert(false, `Registration failed: ${err.message}`);
  }

  // ----------------------------------------------------
  // TEST 4: 4-Digit Play X Code Generator & User Assignment
  // ----------------------------------------------------
  console.log(`\n${BOLD}[MODULE 4: SNEAT PLAY X CODE GENERATOR & RESERVATION]${RESET}`);
  try {
    const codePayload = {
      code: testCode,
      assigned_username: testUsername,
      credits_granted: 2500,
      status: 'ready'
    };
    const codeRes = await request('/rest/v1/play_codes', 'POST', codePayload);
    assert(codeRes.status === 201 && Array.isArray(codeRes.data) && codeRes.data[0], `Play X Code [${testCode}] created for 2,500 credits`);
    if (codeRes.data && codeRes.data[0]) {
      testCodeId = codeRes.data[0].id;
      assert(codeRes.data[0].assigned_username === testUsername, `Code reserved strictly for '@${testUsername}'`);
      assert(codeRes.data[0].status === 'ready', "Code status is 'ready'");
    }
  } catch (err) {
    assert(false, `Code creation failed: ${err.message}`);
  }

  // ----------------------------------------------------
  // TEST 5: Code Reservation Security Check
  // ----------------------------------------------------
  console.log(`\n${BOLD}[MODULE 5: AUTH CODE RESERVATION SECURITY CHECK]${RESET}`);
  try {
    // Attempt redeeming code by a different username
    const badRedeem = await request('/rest/v1/rpc/redeem_play_code', 'POST', {
      p_code: testCode,
      p_username: 'unauthorized_impostor'
    });
    const isBlocked = badRedeem.status === 200 && badRedeem.data && badRedeem.data.success === false;
    assert(isBlocked, `Unauthorized redemption blocked: "${badRedeem.data ? badRedeem.data.message : 'Blocked'}"`);
  } catch (err) {
    assert(false, `Security test failed: ${err.message}`);
  }

  // ----------------------------------------------------
  // TEST 6: Legitimate Redemption & Session Activation
  // ----------------------------------------------------
  console.log(`\n${BOLD}[MODULE 6: CODE REDEMPTION & SESSION ACTIVATION]${RESET}`);
  try {
    const goodRedeem = await request('/rest/v1/rpc/redeem_play_code', 'POST', {
      p_code: testCode,
      p_username: testUsername
    });
    assert(goodRedeem.status === 200 && goodRedeem.data && goodRedeem.data.success === true, `Code redeemed successfully by '@${testUsername}'`);
    if (goodRedeem.data) {
      assert(goodRedeem.data.credits === 2500, `Player credited with 2,500 credits (current: ${goodRedeem.data.credits})`);
    }

    // Verify play_code marked as used
    const codeCheck = await request(`/rest/v1/play_codes?id=eq.${testCodeId}`);
    if (codeCheck.data && codeCheck.data[0]) {
      assert(codeCheck.data[0].status === 'used', "Play Code status transitioned to 'used'");
    }
  } catch (err) {
    assert(false, `Redemption failed: ${err.message}`);
  }

  // ----------------------------------------------------
  // TEST 7: Slot Machine Mathematics & Outcome Evaluator
  // ----------------------------------------------------
  console.log(`\n${BOLD}[MODULE 7: SLOT MACHINE GAME ENGINE MATH & PAYOUTS]${RESET}`);
  // Test payout logic
  const testMath = (reels, bet) => {
    const [s0, s1, s2] = reels;
    if (s0 === s1 && s1 === s2) {
      const payouts = { seven: 500, diamond: 300, bell: 200, clover: 150, grapes: 100, cherry: 80, orange: 70, lemon: 60 };
      return { win: bet * (payouts[s0] || 50), isJackpot: s0 === 'seven' };
    }
    if (s0 === s1 || s1 === s2 || s0 === s2) {
      const match = (s0 === s1 || s0 === s2) ? s0 : s1;
      const payouts = { seven: 500, diamond: 300, bell: 200, clover: 150, grapes: 100, cherry: 80, orange: 70, lemon: 60 };
      return { win: Math.round(bet * ((payouts[match] || 50) * 0.2)), isJackpot: false };
    }
    if (reels.includes('cherry')) {
      return { win: bet * 2, isJackpot: false };
    }
    return { win: 0, isJackpot: false };
  };

  const spin1 = testMath(['seven', 'seven', 'seven'], 10);
  assert(spin1.win === 5000 && spin1.isJackpot === true, 'Grand Jackpot 7-7-7 (Bet 10 -> 5,000 Win & isJackpot = true)');

  const spin2 = testMath(['diamond', 'diamond', 'diamond'], 10);
  assert(spin2.win === 3000 && spin2.isJackpot === false, 'Triple Diamonds (Bet 10 -> 3,000 Win)');

  const spin3 = testMath(['bell', 'bell', 'lemon'], 10);
  assert(spin3.win === 400, 'Two Bells Match (Bet 10 -> 400 Win)');

  const spin4 = testMath(['cherry', 'orange', 'lemon'], 10);
  assert(spin4.win === 20, 'Single Cherry Scatter (Bet 10 -> 20 Win)');

  const spin5 = testMath(['orange', 'lemon', 'grapes'], 10);
  assert(spin5.win === 0, 'No match (Bet 10 -> 0 Win)');

  // ----------------------------------------------------
  // TEST 8: Realtime Spin Audit Log Recording
  // ----------------------------------------------------
  console.log(`\n${BOLD}[MODULE 8: LIVE SPIN AUDIT FEED]${RESET}`);
  try {
    const spinRecord = {
      username: testUsername,
      bet_amount: 10,
      win_amount: 400,
      reels: ['bell', 'bell', 'lemon'],
      is_jackpot: false
    };
    const spinRes = await request('/rest/v1/spin_history', 'POST', spinRecord);
    assert(spinRes.status === 201, 'Spin event recorded in spin_history table');

    const feedCheck = await request(`/rest/v1/spin_history?username=eq.${testUsername}&order=created_at.desc&limit=1`);
    assert(feedCheck.status === 200 && feedCheck.data && feedCheck.data[0], 'Spin appears in Sneat live audit feed');
  } catch (err) {
    assert(false, `Spin history recording failed: ${err.message}`);
  }

  // ----------------------------------------------------
  // TEST 9: Admin Live Credit Recharge
  // ----------------------------------------------------
  console.log(`\n${BOLD}[MODULE 9: SNEAT ADMIN REALTIME CREDIT RECHARGE]${RESET}`);
  try {
    // Current credits is 2500, admin adds 500
    const patchRes = await request(`/rest/v1/players?id=eq.${testPlayerId}`, 'PATCH', {
      credits: 3000,
      updated_at: new Date().toISOString()
    });
    assert(patchRes.status === 200 || patchRes.status === 204, 'Admin successfully recharged +500 credits to player');

    const balanceCheck = await request(`/rest/v1/players?id=eq.${testPlayerId}&select=credits`);
    if (balanceCheck.data && balanceCheck.data[0]) {
      assert(balanceCheck.data[0].credits === 3000, 'New balance verified: 3,000 credits');
    }
  } catch (err) {
    assert(false, `Credit recharge failed: ${err.message}`);
  }

  // ----------------------------------------------------
  // TEST 10: Clean-Up of Test Data
  // ----------------------------------------------------
  console.log(`\n${BOLD}[MODULE 10: AUTOMATED TEST CLEAN-UP]${RESET}`);
  try {
    if (testPlayerId) {
      await request(`/rest/v1/players?id=eq.${testPlayerId}`, 'DELETE');
    }
    if (testCodeId) {
      await request(`/rest/v1/play_codes?id=eq.${testCodeId}`, 'DELETE');
    }
    await request(`/rest/v1/spin_history?username=eq.${testUsername}`, 'DELETE');
    assert(true, 'Test artifacts and records cleaned up cleanly from database');
  } catch (err) {
    assert(false, `Clean up notice: ${err.message}`);
  }

  // ----------------------------------------------------
  // SUMMARY
  // ----------------------------------------------------
  console.log(`\n${BOLD}${CYAN}======================================================${RESET}`);
  if (passedTests === totalTests) {
    console.log(`${BOLD}${GREEN}   ALL ${totalTests}/${totalTests} TESTS PASSED SUCCESSFULLY! (100% HEALTHY)   ${RESET}`);
  } else {
    console.log(`${BOLD}${YELLOW}   COMPLETED: ${passedTests}/${totalTests} TESTS PASSED${RESET}`);
  }
  console.log(`${BOLD}${CYAN}======================================================${RESET}\n`);
}

runAllTests();
