import { VanillaMachine, normalizeProps, spreadProps } from '@zag-js/vanilla';

export class ZagController {
  constructor(host, machine, props, connectFn, getBindings) {
    this.host = host;
    this.connectFn = connectFn;
    this.getBindings = getBindings;
    this.cleanups = [];

    this.machine = new VanillaMachine(machine, props);
    this.host.addController(this);
  }

  get api() {
    return this.connectFn(this.machine.service, normalizeProps);
  }

  hostConnected() {
    this.machine.start();
    this.unsubscribe = this.machine.subscribe(() => {
      this.host.requestUpdate();
    });
  }

  hostUpdated() {
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];

    const bindings = this.getBindings(this.api, this.host.renderRoot);
    for (const [el, props] of bindings) {
      if (el) {
        this.cleanups.push(spreadProps(el, props));
      }
    }
  }

  hostDisconnected() {
    this.cleanups.forEach((fn) => fn());
    this.unsubscribe?.();
    this.machine.stop();
  }
}
