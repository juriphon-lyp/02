
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { Booking, bookings } from './bookings.data.js';

const ROOMS = ['R301', 'R302', 'R401', 'R402'];

@Injectable()
export class BookingsService {
  private items: Booking[] = [...bookings];
  private nextId = 11;

  private isValidDate(value: unknown): boolean {
    if (typeof value !== 'string') {
      return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }

  private validate(
    input: Record<string, unknown>,
    partial = false,
  ) {
    const allowed = [
      'room',
      'bookedBy',
      'date',
      'startHour',
      'hours',
    ];

    for (const key of Object.keys(input)) {
      if (!allowed.includes(key)) {
        throw new BadRequestException(`ไม่อนุญาตให้ส่ง ${key}`);
      }
    }

    if (!partial) {
      for (const key of allowed) {
        if (!(key in input)) {
          throw new BadRequestException(`กรุณาระบุ ${key}`);
        }
      }
    }

    if ('room' in input && !ROOMS.includes(input.room as string)) {
      throw new BadRequestException('room ไม่ถูกต้อง');
    }

    if ('bookedBy' in input) {
      if (
        typeof input.bookedBy !== 'string' ||
        input.bookedBy.trim().length < 1 ||
        input.bookedBy.length > 80
      ) {
        throw new BadRequestException(
          'bookedBy ต้องมีความยาว 1-80 อักขระ',
        );
      }
    }

    if ('date' in input && !this.isValidDate(input.date)) {
      throw new BadRequestException(
        'date ต้องอยู่ในรูปแบบ YYYY-MM-DD',
      );
    }

    if ('startHour' in input) {
      if (
        !Number.isInteger(input.startHour) ||
        (input.startHour as number) < 8 ||
        (input.startHour as number) > 18
      ) {
        throw new BadRequestException(
          'startHour ต้องเป็นจำนวนเต็ม 8-18',
        );
      }
    }

    if ('hours' in input) {
      if (
        !Number.isInteger(input.hours) ||
        (input.hours as number) < 1 ||
        (input.hours as number) > 4
      ) {
        throw new BadRequestException(
          'hours ต้องเป็นจำนวนเต็ม 1-4',
        );
      }
    }

    if (partial && Object.keys(input).length === 0) {
      throw new BadRequestException(
        'กรุณาระบุข้อมูลที่ต้องการแก้ไข',
      );
    }
  }

  findAll(
    room: string | undefined,
    date: string | undefined,
    page: number,
    limit: number,
  ) {
    if (room && !ROOMS.includes(room)) {
      throw new BadRequestException('room ไม่ถูกต้อง');
    }

    if (date !== undefined && !this.isValidDate(date)) {
      throw new BadRequestException(
        'date ต้องอยู่ในรูปแบบ YYYY-MM-DD',
      );
    }

    const filtered = this.items.filter((item) => {
      return (
        (!room || item.room === room) &&
        (!date || item.date === date)
      );
    });

    const start = (page - 1) * limit;

    return {
      data: filtered.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  search(q: string) {
    const keyword = q.toLowerCase();

    return {
      data: this.items.filter((item) =>
        item.bookedBy.toLowerCase().includes(keyword),
      ),
    };
  }

  findOne(id: number): Booking {
    const booking = this.items.find((item) => item.id === id);

    if (!booking) {
      throw new NotFoundException(`ไม่พบรายการจองรหัส ${id}`);
    }

    return booking;
  }

  create(input: Record<string, unknown>): Booking {
    this.validate(input);

    const booking: Booking = {
      id: this.nextId++,
      ...(input as Omit<Booking, 'id'>),
    };

    this.items.push(booking);
    return booking;
  }

  update(
    id: number,
    input: Record<string, unknown>,
  ): Booking {
    const booking = this.findOne(id);

    this.validate(input, true);
    Object.assign(booking, input);

    return booking;
  }

  remove(id: number): void {
    const booking = this.findOne(id);
    this.items.splice(this.items.indexOf(booking), 1);
  }
}
