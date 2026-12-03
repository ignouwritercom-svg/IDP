// The real React Stripe.js adapter runs against a fake SDK. No payment requests leave the test.
const probe = window.checkoutProbe = {
    requests: [], intents: 0, orders: 0, submits: 0, confirmations: 0,
    stripeVerifications: 0, razorpayVerifications: 0, mounts: 0, destroys: 0, redirects: [], groups: [],
};
const noop = () => { };
export const loadStripe = () => Promise.resolve({
    createToken: noop, createPaymentMethod: noop, confirmCardPayment: noop,
    _registerWrapper: noop, registerAppInfo: noop,
    elements: (options) => {
        const handlers = {};
        let ready = false;
        let mounted = false;
        let iframe;
        const emit = (event, data) => handlers[event]?.forEach((callback) => callback(data));
        const element = {
            on: (event, callback) => { (handlers[event] ||= new Set()).add(callback); },
            off: (event, callback) => handlers[event]?.delete(callback),
            mount: (node) => { mounted = true; probe.mounts++; iframe = document.createElement("iframe"); iframe.title = "Test secure payment field"; node.appendChild(iframe); },
            destroy: () => { mounted = false; probe.destroys++; iframe?.remove(); },
            update: noop,
        };
        const group = {
            secret: options.clientSecret,
            create: () => element, update: noop,
            getElement: () => mounted ? element : null,
            submit: async () => {
                probe.submits++;
                if (!ready || !mounted)
                    throw new Error("We could not retrieve data from the specified Element. Please make sure the Element is mounted and ready.");
                await new Promise((resolve) => setTimeout(resolve, 200));
                if (!mounted)
                    throw new Error("Payment Element was unmounted during submission");
                return {};
            },
            emitReady: () => { ready = true; emit("ready"); },
            emitError: () => { ready = false; emit("loaderror", { error: { message: "Test load failure" } }); },
        };
        probe.groups.push(group);
        return group;
    },
    confirmPayment: async () => {
        probe.confirmations++;
        await new Promise((resolve) => setTimeout(resolve, 200));
        return { paymentIntent: { id: "pi_fixture_paid", status: "succeeded" } };
    },
});
