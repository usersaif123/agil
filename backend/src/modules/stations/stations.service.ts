import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Station, StationDocument } from './schemas/station.schema';
import { ServiceType } from '../../common/enums/appointment.enum';
import { DEFAULT_SERVICE_TIMES } from '../../common/constants/service-times.constant';

interface SeedService {
  name: ServiceType;
  avgDurationMinutes: number;
  totalSlots: number;
}

interface SeedOperatingHours {
  day: string;
  openTime: string;
  closeTime: string;
}

interface SeedStation {
  name: string;
  address: string;
  coordinates: { lat: number; lng: number };
  services: SeedService[];
  operatingHours: SeedOperatingHours[];
  deliveryBays: number;
}

const WEEK_HOURS: SeedOperatingHours[] = [
  { day: 'monday', openTime: '07:00', closeTime: '20:00' },
  { day: 'tuesday', openTime: '07:00', closeTime: '20:00' },
  { day: 'wednesday', openTime: '07:00', closeTime: '20:00' },
  { day: 'thursday', openTime: '07:00', closeTime: '20:00' },
  { day: 'friday', openTime: '07:00', closeTime: '20:00' },
  { day: 'saturday', openTime: '08:00', closeTime: '18:00' },
];

const FULL_SERVICES: SeedService[] = [
  {
    name: ServiceType.VIDANGE,
    avgDurationMinutes: DEFAULT_SERVICE_TIMES[ServiceType.VIDANGE],
    totalSlots: 2,
  },
  {
    name: ServiceType.LAVAGE,
    avgDurationMinutes: DEFAULT_SERVICE_TIMES[ServiceType.LAVAGE],
    totalSlots: 2,
  },
  {
    name: ServiceType.CONTROLE_TECHNIQUE,
    avgDurationMinutes: DEFAULT_SERVICE_TIMES[ServiceType.CONTROLE_TECHNIQUE],
    totalSlots: 1,
  },
];

const SEED_STATIONS: SeedStation[] = [
  {
    name: 'Station El Menzah',
    address: 'Avenue de la République, El Menzah, Tunis',
    coordinates: { lat: 36.8389, lng: 10.1658 },
    services: FULL_SERVICES,
    operatingHours: WEEK_HOURS,
    deliveryBays: 3,
  },
  {
    name: 'Station Centre Urbain Nord',
    address: 'Av. de l’Environnement, Centre Urbain Nord, Tunis',
    coordinates: { lat: 36.8426, lng: 10.1965 },
    services: FULL_SERVICES,
    operatingHours: WEEK_HOURS,
    deliveryBays: 2,
  },
  {
    name: 'Station Lac II',
    address: 'Berges du Lac II, Tunis',
    coordinates: { lat: 36.818, lng: 10.23 },
    services: FULL_SERVICES,
    operatingHours: WEEK_HOURS,
    deliveryBays: 2,
  },
  {
    name: 'Station La Marsa',
    address: 'Avenue Habib Bourguiba, La Marsa, Tunis',
    coordinates: { lat: 36.8833, lng: 10.3167 },
    services: FULL_SERVICES,
    operatingHours: WEEK_HOURS,
    deliveryBays: 3,
  },
  {
    name: 'Station Ariana',
    address: 'Avenue Hédi Chaker, Ariana',
    coordinates: { lat: 36.8625, lng: 10.1956 },
    services: FULL_SERVICES,
    operatingHours: WEEK_HOURS,
    deliveryBays: 2,
  },
  {
    name: 'Station Ben Arous',
    address: 'Route de Tunis, Ben Arous',
    coordinates: { lat: 36.7521, lng: 10.2206 },
    services: FULL_SERVICES,
    operatingHours: WEEK_HOURS,
    deliveryBays: 2,
  },
  {
    name: 'Station Hammamet',
    address: 'Avenue des Nations Unies, Hammamet',
    coordinates: { lat: 36.4, lng: 10.5833 },
    services: FULL_SERVICES,
    operatingHours: WEEK_HOURS,
    deliveryBays: 2,
  },
  {
    name: 'Station Sousse',
    address: 'Boulevard du 14 Janvier, Sousse',
    coordinates: { lat: 35.8256, lng: 10.6084 },
    services: FULL_SERVICES,
    operatingHours: WEEK_HOURS,
    deliveryBays: 3,
  },
];

@Injectable()
export class StationsService implements OnModuleInit {
  private defaultStationId?: string;

  constructor(
    @InjectModel(Station.name) private stationModel: Model<StationDocument>,
  ) {}

  async onModuleInit() {
    for (const seed of SEED_STATIONS) {
      const existing = await this.stationModel
        .findOne({ name: seed.name, isActive: true })
        .exec();
      if (existing) continue;

      const created = await this.stationModel.create({
        ...seed,
        isActive: true,
      });
      if (!this.defaultStationId) {
        this.defaultStationId = created._id.toString();
      }
    }

    if (!this.defaultStationId) {
      const first = await this.stationModel.findOne({ isActive: true }).exec();
      this.defaultStationId = first?._id.toString();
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
