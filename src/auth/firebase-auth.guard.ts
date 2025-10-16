import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Inject } from '@nestjs/common';
import { app } from 'firebase-admin';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(@Inject('FIREBASE_APP') private firebaseApp: app.App) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authorizationHeader = request.headers.authorization;

    if (!authorizationHeader) {
      throw new UnauthorizedException('Authorization header is missing.');
    }

    const [type, idToken] = authorizationHeader.split(' ');

    if (type !== 'Bearer' || !idToken) {
      throw new UnauthorizedException('Invalid authorization header format.');
    }

    try {
      const decodedToken = await this.firebaseApp.auth().verifyIdToken(idToken);
      request.user = decodedToken; // Attach the decoded user to the request object
      return true;
    } catch (error) {
      throw new UnauthorizedException('Firebase token validation failed.');
    }
  }
}
