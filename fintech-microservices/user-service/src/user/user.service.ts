import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateAddressDto, UpdateAddressDto, CreateKycDto } from './dto/user.dto';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ─── User Profile ───

  /**
   * Get user profile by ID.
   */
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        address: {
          where: { isDefault: true },
          take: 1,
        },
        kycRecords: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { address, kycRecords, ...profile } = user;

    return {
      ...profile,
      defaultAddress: address[0] || null,
      latestKyc: kycRecords[0] || null,
    };
  }

  /**
   * Update user profile.
   */
  async updateProfile(userId: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.firstName && { firstName: dto.firstName }),
        ...(dto.lastName && { lastName: dto.lastName }),
        ...(dto.phoneNumber !== undefined && { phoneNumber: dto.phoneNumber }),
        ...(dto.avatarUrl !== undefined && { avatarUrl: dto.avatarUrl }),
        ...(dto.bio !== undefined && { bio: dto.bio }),
        ...(dto.dateOfBirth && { dateOfBirth: new Date(dto.dateOfBirth) }),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        avatarUrl: true,
        phoneNumber: true,
        bio: true,
        dateOfBirth: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    this.logger.log(`User profile updated: ${userId}`);
    return updated;
  }

  /**
   * List users with pagination and search.
   */
  async listUsers(page = 1, limit = 20, search?: string, status?: string) {
    const skip = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (status) {
      where.status = status;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          status: true,
          avatarUrl: true,
          phoneNumber: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Deactivate a user account.
   */
  async deactivateUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }

    if (user.status === 'SUSPENDED') {
      throw new BadRequestException('User account is already suspended');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { status: 'INACTIVE' },
    });

    this.logger.log(`User deactivated: ${userId}`);
    return updated;
  }

  /**
   * Suspend a user account (admin only).
   */
  async suspendUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { status: 'SUSPENDED' },
    });

    this.logger.log(`User suspended: ${userId}`);
    return updated;
  }

  // ─── Address Management ───

  async getAddresses(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async createAddress(userId: string, dto: CreateAddressDto) {
    // If this is the first address or marked default, unset other defaults
    if (dto.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    // Check if it's the first address
    const existingCount = await this.prisma.address.count({ where: { userId } });

    const address = await this.prisma.address.create({
      data: {
        userId,
        street: dto.street,
        city: dto.city,
        state: dto.state,
        zipCode: dto.zipCode,
        country: dto.country || 'India',
        isDefault: dto.isDefault ?? existingCount === 0,
      },
    });

    this.logger.log(`Address created for user ${userId}: ${address.id}`);
    return address;
  }

  async updateAddress(userId: string, addressId: string, dto: UpdateAddressDto) {
    const address = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new NotFoundException(`Address ${addressId} not found`);
    }

    if (dto.isDefault) {
      await this.prisma.address.updateMany({
        where: { userId, isDefault: true, id: { not: addressId } },
        data: { isDefault: false },
      });
    }

    const updated = await this.prisma.address.update({
      where: { id: addressId },
      data: {
        ...(dto.street && { street: dto.street }),
        ...(dto.city && { city: dto.city }),
        ...(dto.state && { state: dto.state }),
        ...(dto.zipCode && { zipCode: dto.zipCode }),
        ...(dto.country && { country: dto.country }),
        ...(dto.isDefault !== undefined && { isDefault: dto.isDefault }),
      },
    });

    return updated;
  }

  async deleteAddress(userId: string, addressId: string) {
    const address = await this.prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new NotFoundException(`Address ${addressId} not found`);
    }

    await this.prisma.address.delete({ where: { id: addressId } });

    this.logger.log(`Address deleted: ${addressId}`);
    return { message: 'Address deleted successfully' };
  }

  // ─── KYC Verification ───

  async submitKyc(userId: string, dto: CreateKycDto) {
    // Check for existing pending KYC
    const existingKyc = await this.prisma.kycRecord.findFirst({
      where: {
        userId,
        documentType: dto.documentType,
        status: { in: ['PENDING', 'VERIFIED'] },
      },
    });

    if (existingKyc) {
      if (existingKyc.status === 'VERIFIED') {
        throw new ConflictException(`${dto.documentType} is already verified`);
      }
      throw new ConflictException(`${dto.documentType} verification is already pending`);
    }

    const kycRecord = await this.prisma.kycRecord.create({
      data: {
        userId,
        documentType: dto.documentType,
        documentNumber: dto.documentNumber,
        status: 'PENDING',
      },
    });

    this.logger.log(`KYC submitted for user ${userId}: ${dto.documentType}`);
    return kycRecord;
  }

  async getKycRecords(userId: string) {
    return this.prisma.kycRecord.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async verifyKyc(kycId: string, approved: boolean, reason?: string) {
    const record = await this.prisma.kycRecord.findUnique({
      where: { id: kycId },
    });

    if (!record) {
      throw new NotFoundException(`KYC record ${kycId} not found`);
    }

    if (record.status !== 'PENDING') {
      throw new BadRequestException(`KYC record is already ${record.status}`);
    }

    const updated = await this.prisma.kycRecord.update({
      where: { id: kycId },
      data: {
        status: approved ? 'VERIFIED' : 'REJECTED',
        verifiedAt: approved ? new Date() : null,
        rejectionReason: approved ? null : reason || 'Document verification failed',
      },
    });

    this.logger.log(`KYC ${approved ? 'verified' : 'rejected'}: ${kycId}`);
    return updated;
  }

  // ─── Statistics ───

  async getStats() {
    const [
      totalUsers,
      activeUsers,
      newUsersThisMonth,
      kycVerified,
      kycPending,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { status: 'ACTIVE' } }),
      this.prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
      this.prisma.kycRecord.count({ where: { status: 'VERIFIED' } }),
      this.prisma.kycRecord.count({ where: { status: 'PENDING' } }),
    ]);

    return {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      newUsersThisMonth,
      kycVerified,
      kycPending,
      kycVerificationRate: kycVerified + kycPending > 0
        ? ((kycVerified / (kycVerified + kycPending)) * 100).toFixed(1)
        : '0.0',
    };
  }
}
