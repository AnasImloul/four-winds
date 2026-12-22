// The network layer's public face: the only way the rest of the client talks to the server. Features call intents on
// Server and listen to the net:* events declared in messages/; opcodes, sub-operations, byte layouts, sequence numbers
// and reason codes stay inside net/. See docs/FOUR-WINDS-PROTOCOL.md.
import { Connection } from './connection.js';
import { access } from './messages/access.js';
import { arcade } from './messages/arcade.js';
import { combat } from './messages/combat.js';
import { core } from './messages/core.js';
import { dev } from './messages/dev.js';
import { duel } from './messages/duel.js';
import { economy } from './messages/economy.js';
import { mobs } from './messages/mobs.js';
import { profile } from './messages/profile.js';
import { shrine } from './messages/shrine.js';
import { social } from './messages/social.js';
export { MODE } from './flags.js';
export { ONI_KIND } from './messages/mobs.js';
const areas = (net) => ({
    ...access(net), ...core(net), ...profile(net), ...combat(net), ...shrine(net), ...mobs(net), ...economy(net), ...social(net), ...duel(net), ...dev(net), ...arcade(net),
});
export function createServer(bus) {
    const net = new Connection(bus);
    return { ...areas(net), onReject: (intent, fn) => net.onRefused(intent, fn) };
}
