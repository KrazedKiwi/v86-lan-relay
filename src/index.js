import { DurableObject } from "cloudflare:workers";

export class LanHub extends DurableObject {
  async fetch(request) {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    // Accept WebSocket using Hibernation API (free & 24/7)
    this.ctx.acceptWebSocket(server);

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    // Broadcast raw Ethernet frames from one player to all other players in the room
    for (const peer of this.ctx.getWebSockets()) {
      if (peer !== ws && peer.readyState === WebSocket.OPEN) {
        try {
          peer.send(message);
        } catch (e) {}
      }
    }
  }

  async webSocketClose(ws, code, reason) {
    try { ws.close(code, reason); } catch (e) {}
  }
}

export default {
  async fetch(request, env) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("v86 Virtual LAN Switch is Online!", { status: 200 });
    }
    const id = env.LAN_HUB.idFromName("main-lan-room");
    const stub = env.LAN_HUB.get(id);
    return stub.fetch(request);
  }
};
