import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  async authorize() {
    return 'Hello World!';
  }
}
