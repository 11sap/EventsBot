import { model, Schema } from 'mongoose';

export interface ICreatedEvent {
  _id: Schema.Types.ObjectId;
  guild: string;
  eventId: Schema.Types.ObjectId;
  eventerId: string;
  points: number;
  isActive: boolean;
  announceChannel: string;
  voiceChannel: string;
  manageThread: string;
  textChannel: string;
  statMessage: string;
  scheduleId: string;
  activeTime: number;
  finished: boolean;
  lastPing: Date;
  activityStats: Map<string, number>;
  denyActivityStat: Map<string, number>;
  errUsers: Map<string, number>;
  createdAt: Date;
}

const schema = new Schema<ICreatedEvent>(
  {
    guild: { type: String, required: true },
    eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    eventerId: { type: String, required: true },
    points: { type: Number, default: 0 },
    isActive: { type: Boolean, default: false },
    announceChannel: { type: String, required: true },
    voiceChannel: { type: String, required: true },
    manageThread: { type: String, required: true },
    textChannel: { type: String, required: true },
    statMessage: { type: String, default: '' },
    scheduleId: { type: String, default: '' },
    activeTime: { type: Number, default: 0 },
    finished: { type: Boolean, default: false },
    lastPing: { type: Date, default: null },
    activityStats: { type: Map, of: Number, default: {} },
    denyActivityStat: { type: Map, of: Number, default: {} },
    errUsers: { type: Map, of: Number, default: {} },
  },
  {
    timestamps: true,
  },
);

export const CreatedEvent = model<ICreatedEvent>('CreatedEvent', schema);
