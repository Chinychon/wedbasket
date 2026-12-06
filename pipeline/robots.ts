export type RobotsDecision = { allowed: boolean; robotsUrl: string; note: string };

type Rule = { kind: "allow" | "disallow"; path: string };

function parseGroups(text: string): Rule[] {
  const rules: Rule[] = [];
  let agents: string[] = [];
  let matched = false;
  const flushAgent = (agent: string) => {
    if (agents.length && matched) {
      agents = [agent.toLowerCase()];
      matched = false;
      return;
    }
    if (!agents.length || matched) agents = [agent.toLowerCase()];
    else agents.push(agent.toLowerCase());
    matched = false;
  };
  for (const raw of text.split("\n")) {
    const line = raw.split("#")[0]?.trim() ?? "";
    if (!line || !line.includes(":")) continue;
    const splitAt = line.indexOf(":");
    const key = line.slice(0, splitAt).trim().toLowerCase();
    const value = line.slice(splitAt + 1).trim();
    if (key === "user-agent") flushAgent(value);
    if ((key === "allow" || key === "disallow") && agents.includes("*")) {
      rules.push({ kind: key, path: value });
      matched = true;
    }
  }
  return rules;
}

export function decideRobots(robotsText: string | null, robotsStatus: number, targetUrl: string): RobotsDecision {
  const robotsUrl = new URL("/robots.txt", targetUrl).toString();
  if (robotsText == null) {
    if (robotsStatus === 404) return { allowed: true, robotsUrl, note: "robots.txt 404; treated as allow" };
    return { allowed: false, robotsUrl, note: `could not read robots.txt (HTTP ${robotsStatus}); skipped` };
  }
  const path = `${new URL(targetUrl).pathname}${new URL(targetUrl).search}`;
  let best: { length: number; allow: boolean; rule: string } | null = null;
  for (const rule of parseGroups(robotsText)) {
    if (!rule.path) continue;
    const exact = rule.path.endsWith("$");
    const token = exact ? rule.path.slice(0, -1) : rule.path;
    const match = exact ? path === token : path.startsWith(token);
    if (!match) continue;
    const allow = rule.kind === "allow";
    if (!best || token.length > best.length || (token.length === best.length && allow)) {
      best = { length: token.length, allow, rule: `${rule.kind}:${rule.path}` };
    }
  }
  if (!best) return { allowed: true, robotsUrl, note: "no matching disallow" };
  return { allowed: best.allow, robotsUrl, note: best.allow ? `allowed by ${best.rule}` : `disallowed by ${best.rule}` };
}

export const BOT_UA = "WedBasketBot/1.0 (+https://wedbasket.local/bot; public price research; rate-limited)";
