import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Station, StationDocument } from './schemas/station.schema';
import { ServiceType } from '../../common/enums/appointment.enum';
import { DEFAULT_SERVICE_TIMES } from '../../common/constants/service-times.constant';

@Injectable()
export class StationsService implements OnModuleInit {
  private defaultStationId?: string;

  constructor(
    @InjectModel(Station.name) private stationModel: Model<StationDocument>,
  ) {}

  async onModuleInit() {
    const existing = await this.stationModel.findOne({ isActive: true }).exec();
    if (!existing) {
      const station = await this.stationModel.create({
        name: 'Station El Menzah',
        address: 'Avenue de la République, El Menzah, Tunis',
        coordinates: { lat: 36.8389, lng: 10.1658 },
        services: [
          { name: ServiceType.VIDANGE, avgDurationMinutes: DEFAULT_SERVICE_TIMES[ServiceType.VIDANGE], totalSlots: 2 },
          { name: ServiceType.LAVAGE, avgDurationMinutes: DEFAULT_SERVICE_TIMES[ServiceType.LAVAGE], totalSlots: 2 },
          { name: ServiceType.CONTROLE_TECHNIQUE, avgDurationMinutes: DEFAULT_SERVICE_TIMES[ServiceType.CONTROLE_TECHNIQUE], totalSlots: 1 },
        ],
        operatingHours: [
          { day: 'monday', openTime: '07:00', closeTime: '20:00' },
          { day: 'tuesday', openTime: '07:00', closeTime: '20:00' },
          { day: 'wednesday', openTime: '07:00', closeTime: '20:00' },
          { day: 'thursday', openTime: '07:00', closeTime: '20:00' },
          { day: 'friday', openTime: '07:00', closeTime: '20:00' },
          { day: 'saturday', openTime: '08:00', closeTime: '18:00' },
        ],
        deliveryBays: 3,
        isActive: true,
      });
      this.defaultStationId = station._id.toString();
    } else {
      this.defaultStationId = existing._id.toString();
    }
  }

  async findAll(): Promise<StationDocument[]> {
    return this.stationModel.find({ isActive: true }).exec();
  }

  async findById(id: string): Promise<StationDocument | null> {
    return this.stationModel.findById(id).exec();
  }

  getDefaultStationId(): string | undefined {
    return this.defaultStationId;
  }
}
