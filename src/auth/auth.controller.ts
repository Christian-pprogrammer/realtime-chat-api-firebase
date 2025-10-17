import { Controller, Get, UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from './firebase-auth.guard';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {

    constructor(private authService: AuthService) {}

    @Get('users')
    @UseGuards(FirebaseAuthGuard)
    async getAllUsers() {
        const users = await this.authService.getAllUsers();
        return { users };
    }

}
