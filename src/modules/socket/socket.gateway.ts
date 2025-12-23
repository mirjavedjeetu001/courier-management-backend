import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  emitParcelStatusUpdate(parcel: any) {
    this.server.emit('parcel-status-update', {
      parcelId: parcel.id,
      trackingNumber: parcel.trackingNumber,
      status: parcel.status,
      timestamp: new Date(),
    });
  }

  emitParcelAssigned(parcel: any) {
    this.server.emit('parcel-assigned', {
      parcelId: parcel.id,
      trackingNumber: parcel.trackingNumber,
      agentId: parcel.agentId,
      timestamp: new Date(),
    });
  }

  emitLocationUpdate(parcelId: string, latitude: number, longitude: number) {
    this.server.emit('location-update', {
      parcelId,
      latitude,
      longitude,
      timestamp: new Date(),
    });
  }
}
