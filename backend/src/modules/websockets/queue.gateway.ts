import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class QueueGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('queue:join-room')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { stationId: string; serviceType: string },
  ) {
    const roomName = `queue:${data.stationId}:${data.serviceType}`;
    client.join(roomName);
    console.log(`Client ${client.id} joined room ${roomName}`);
  }

  @SubscribeMessage('station:join-room')
  handleJoinStationRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { stationId: string },
  ) {
    const roomName = `station:${data.stationId}`;
    client.join(roomName);
    console.log(`Client ${client.id} joined room ${roomName}`);
  }

  notifyQueueUpdate(stationId: string, serviceType: string, data: any) {
    const roomName = `queue:${stationId}:${serviceType}`;
    this.server.to(roomName).emit('queue:updated', data);
  }

  notifyTicketCalled(stationId: string, serviceType: string, data: unknown) {
    const roomName = `queue:${stationId}:${serviceType}`;
    this.server.to(roomName).emit('ticket:called', data);
  }

  notifyAgentNewTicket(stationId: string, data: unknown) {
    const roomName = `agent:${stationId}`;
    this.server.to(roomName).emit('agent:new-ticket', data);
  }

  notifyDeliveryStatusUpdate(stationId: string, data: any) {
    const roomName = `station:${stationId}`;
    this.server.to(roomName).emit('delivery:status', data);
  }
}
