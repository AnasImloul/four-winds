import { Bus } from '../../core/events.js';
import { Connection } from '../connection.js';
const actions = ['status', 'issue', 'link', 'check', 'approve', 'cancel', 'revoke', 'recover', 'request', 'collect', 'prepare', 'confirm'];
const errors = ['', 'Invalid or expired. Check your code and try again.', '', 'Too many requests. Wait a moment and retry.',
    'Device limit reached. Remove other devices first.', 'Recovery requires a secure connection and a server with saves enabled.'];
function channel(net) {
    const pending = new Map();
    net.receive(0xb7, r => {
        const op = r.u8(), status = r.u8(), done = pending.get(op);
        if (!done)
            return;
        if (status)
            return done({ waiting: status === 2 }, errors[status]);
        const reply = {};
        switch (actions[op]) {
            case 'status':
                reply.account = { enabled: !!r.u8(), protected: !!r.u8(), devices: r.u8(),
                    scores: { drums: r.u32(), shuriken: r.u32(), bamboo: r.u32(), koi: r.u32(), leap: r.u32() } };
                break;
            case 'issue':
            case 'prepare':
                reply.key = r.str();
                break;
            case 'link':
            case 'check':
            case 'request':
                reply.code = r.u32();
                break;
            case 'recover':
            case 'collect':
            case 'confirm':
                reply.token = String(r.u64());
                if (actions[op] === 'recover')
                    reply.key = r.str();
                reply.name = r.str();
        }
        done(reply);
    });
    return (action, value, opening = false) => new Promise((resolve, reject) => {
        const op = actions.indexOf(action);
        if (!window.isSecureContext && op !== 0)
            return reject(new Error(errors[5]));
        if (pending.has(op))
            return reject(new Error('Please wait for the previous request.'));
        const frame = net.frame(0xaf).u8(op);
        if (typeof value === 'string')
            frame.str(value);
        if (typeof value === 'number')
            frame.u32(value);
        const timeout = window.setTimeout(() => pending.get(op)?.({}, 'Connection timed out. Try again.'), 7000);
        pending.set(op, (reply, error) => {
            clearTimeout(timeout);
            pending.delete(op);
            if (error)
                reject(new Error(error));
            else
                resolve(reply);
        });
        if (opening)
            net.connect('Traveler', () => net.send(frame));
        else
            net.send(frame);
    });
}
export function access(net) {
    return {
        account: channel(net),
        traveler() {
            const guest = new Connection(new Bus()), send = channel(guest);
            let first = true;
            return {
                request(action, value) {
                    const result = send(action, value, first);
                    first = false;
                    return result;
                },
                close: () => guest.close(),
            };
        },
    };
}
