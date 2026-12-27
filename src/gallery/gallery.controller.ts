import { Controller, Get, Query } from '@nestjs/common';
import { GalleryService } from './gallery.service.js';

@Controller('gallery')
export class GalleryController {
  constructor(private readonly gallery: GalleryService) {}

  @Get('motions')
  getMotions() {
    const motions = this.gallery.getMotions();
    return motions;
  }

  @Get('motion')
  getMotion(@Query() key: string) {
    const url = this.gallery.getMotion(key);
    return url;
  }
}
