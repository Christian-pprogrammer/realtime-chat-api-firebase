import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { FirebaseModule } from 'src/firebase/firebase.module';
import { AuthController } from './auth.controller';

@Module({
  imports: [FirebaseModule],
  providers: [AuthService],
  controllers: [AuthController]
})
export class AuthModule {}
