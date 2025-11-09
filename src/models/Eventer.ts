import { model, Schema } from 'mongoose';

export interface IEventer {
  _id: Schema.Types.ObjectId;
  guild: string;
  user: string;
  
  
  eventsHeld: number;
  curEventsHeld: number;
  oldEventsHeld: number;
  
  points: number;
  curPoints: number;
  oldPoints: number;
  
  hidden: boolean;
  
  lastUpdate: Date;
}

export function getLastSunday() {
  const today = new Date();
  const daysSinceSunday = today.getDay();
  const lastSunday = new Date(today);
  lastSunday.setDate(today.getDate() - daysSinceSunday);
  lastSunday.setHours(23, 55, 0, 0);
  return lastSunday;
}

const schema = new Schema<IEventer>(
  {
    guild: { type: String, required: true },
    user: { type: String, required: true },
    
    eventsHeld: { type: Number, default: 0 },
    curEventsHeld: { type: Number, default: 0 },
    oldEventsHeld: { type: Number, default: 0 },
    
    points: { type: Number, default: 0 },
    curPoints: { type: Number, default: 0 },
    oldPoints: { type: Number, default: 0 },
    
    hidden: { type: Boolean, default: false },
    
    lastUpdate: { type: Date, default: getLastSunday },
  },
  {
    timestamps: true,
  },
);

export const Eventer = model<IEventer>('Eventer', schema);
