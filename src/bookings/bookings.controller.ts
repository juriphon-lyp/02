
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  BadRequestException,
} from '@nestjs/common';

import { BookingsService } from './bookings.service.js';

@Controller({
  path: 'bookings',
  version: '1',
})
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Get()
  findAll(
    @Query('room') room?: string,
    @Query('date') date?: string,
    @Query('page') pageText = '1',
    @Query('limit') limitText = '10',
  ) {
    const page = Number(pageText);
    const limit = Number(limitText);

    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException(
        'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป',
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      throw new BadRequestException(
        'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50',
      );
    }

    return this.bookingsService.findAll(
      room,
      date,
      page,
      limit,
    );
  }

  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('กรุณาระบุคำค้น q');
    }

    return this.bookingsService.search(q);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id);
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    return this.bookingsService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.bookingsService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.bookingsService.remove(id);
  }
}
