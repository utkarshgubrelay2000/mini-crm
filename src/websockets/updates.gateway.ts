import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import type { Activity } from '../entities/activity.entity';

export interface ActivityUpdatePayload {
  type: 'activity_created' | 'activity_updated' | 'activity_deleted';
  activity: Activity | { id: string };
  accountId?: string;
  leadId?: number;
  timestamp: string;
}

@WebSocketGateway({
  namespace: '/ws',
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class UpdatesGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('UpdatesGateway');

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: Socket, ...args: any[]) {
    this.logger.log(`Client connected: ${client.id}`);
    // Send a welcome message
    client.emit('connected', {
      message: 'Connected to CRM updates',
      clientId: client.id,
      timestamp: new Date().toISOString(),
    });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // Method to broadcast activity updates
  broadcastActivityUpdate(payload: ActivityUpdatePayload) {
    this.logger.log(`Broadcasting activity update: ${payload.type}`);
    this.server.emit('updates', payload);
  }

  // Method to broadcast to specific rooms (e.g., account-specific updates)
  broadcastToAccount(accountId: string, payload: ActivityUpdatePayload) {
    this.logger.log(`Broadcasting to account ${accountId}: ${payload.type}`);
    this.server.to(`account_${accountId}`).emit('updates', payload);
  }

  // Method to broadcast to lead-specific rooms
  broadcastToLead(leadId: number, payload: ActivityUpdatePayload) {
    this.logger.log(`Broadcasting to lead ${leadId}: ${payload.type}`);
    this.server.to(`lead_${leadId}`).emit('updates', payload);
  }
}