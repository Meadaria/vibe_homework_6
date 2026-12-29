import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CreateItemDto } from './dto/create-item.dto.js';
import { PackingItem } from './packing-item.js';

@Injectable()
export class ItemsService {
  private readonly items: PackingItem[] = [];

  findAll(): PackingItem[] {
    return [...this.items];
  }

  create(dto: CreateItemDto): PackingItem {
    const item: PackingItem = {
      id: randomUUID(),
      name: dto.name,
    };

    this.items.push(item);
    return item;
  }
}
