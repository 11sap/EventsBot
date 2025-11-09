import { model, Schema } from 'mongoose';

export interface IEvent {
  _id: Schema.Types.ObjectId;
  guild: string;
  eventName: string;
  eventDescription: string;
  announceImage: string;
  minUsers: number;
  maxUsers: number;
  eventPoints: number;
  eventAward: number;
}

const schema = new Schema<IEvent>(
  {
    guild: { type: String, required: true },
    eventName: { type: String, required: true },
    eventDescription: { type: String, required: true },
    announceImage: { type: String, required: true },
    eventPoints: { type: Number, required: true },
    eventAward: { type: Number, required: true },
    minUsers: { type: Number, default: 0 },
    maxUsers: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  },
);

export const Event = model<IEvent>('Event', schema);
