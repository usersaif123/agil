import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Supplier, SupplierDocument } from './schemas/supplier.schema';
import { UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectModel(Supplier.name) private supplierModel: Model<SupplierDocument>,
  ) {}

  async findOrCreateForUser(user: UserDocument): Promise<SupplierDocument> {
    if (user.companyId) {
      const existing = await this.supplierModel.findById(user.companyId).exec();
      if (existing) return existing;
    }

    let supplier = await this.supplierModel
      .findOne({ contactEmail: user.email })
      .exec();
    if (supplier) return supplier;

    supplier = await this.supplierModel.create({
      companyName: `${user.firstName} ${user.lastName}`,
      contactEmail: user.email,
      phone: user.phone,
      address: 'Tunisia',
      trucks: [],
      isVerified: false,
    });

    return supplier;
  }
}
