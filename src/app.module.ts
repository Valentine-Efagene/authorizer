import { ConfigModule } from '@nestjs/config';

// https://stackoverflow.com/a/71045457/6132438
// Moved here to fix a bug (env not being loaded early enough)
import * as Joi from 'joi';

const envModule = ConfigModule.forRoot({
  validationSchema: Joi.object({
    NODE_ENV: Joi.string()
      .valid('development', 'production', 'test', 'provision')
      .default('development'),
    // APP
    PORT: Joi.number().port().default(3000),

    // DB
    DB_HOST: Joi.string(),
    DB_NAME: Joi.string(),
    DB_PORT: Joi.number().port().default(3306),
    DB_USERNAME: Joi.string(),
    // DB_PASSWORD: ,
    SWAGGER_USER: Joi.string(),
    SWAGGER_PASSWORD: Joi.string(),
  }),
  envFilePath: '.env',
  isGlobal: true,
});

import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { options } from './data-source';
import { AppController } from './app.controller';
import { AccessLoggerMiddleware } from './middleware/AccessLoggerMiddleware';
import { AuthModule, RolesGuard } from '@qshelter/nest-auth';
import { RolePolicyModule } from './role-policy/role-policy.module';

@Module({
  imports: [
    envModule,
    TypeOrmModule.forRoot(options as TypeOrmModuleOptions),
    UserModule,
    // PolicyModule,
    RolePolicyModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useFactory: (reflector: Reflector) => new RolesGuard(reflector),
      inject: [Reflector],
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AccessLoggerMiddleware)
      .forRoutes('*');
  }
}
