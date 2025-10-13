import * as dotenv from 'dotenv';
import { User } from './user/user.entity';
import { DataSource, DataSourceOptions } from 'typeorm';
import { CustomNamingStrategy } from './helpers/CustomNamingStrategy';
import { Policy } from './policy/policy.entity';
import { RolePolicy } from './role-policy/role-policy.entity';

if (process.env.NODE_ENV !== 'test') {
    dotenv.config();
}


const IS_NOT_PRODUCTION_DB = process.env.DB_HOST == '127.0.0.1' || process.env.DB_HOST == "authorizerstackstack-auroraserverlessdbf5657036-sl8xthj6wfkg.cluster-c7ugg08684bq.us-east-1.rds.amazonaws.com"

export const options = {
    type: 'mysql',
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT) ?? 3306,
    username: process.env.DB_USERNAME ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME,
    entities: [
        User,
        // Policy,
        RolePolicy,
    ],
    dropSchema: process.env.NODE_ENV?.includes("test") && IS_NOT_PRODUCTION_DB,
    synchronize: IS_NOT_PRODUCTION_DB,
    namingStrategy: new CustomNamingStrategy(),
    migrations: [__dirname + '/../migrations/*{.ts,.js}'],
}

export default new DataSource(options as DataSourceOptions)