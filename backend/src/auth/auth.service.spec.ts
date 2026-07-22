import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findByEmail: jest.fn(),
            create: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('signed-jwt'),
          },
        },
      ],
    }).compile();

    authService = moduleRef.get(AuthService);
    usersService = moduleRef.get(UsersService);
    jwtService = moduleRef.get(JwtService);
  });

  describe('register', () => {
    it('throws ConflictException when the email is already registered', async () => {
      usersService.findByEmail.mockResolvedValue({ id: '1' } as any);

      await expect(
        authService.register({ name: 'Jane', email: 'jane@example.com', password: 'password123' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('hashes the password and returns an access token on success', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      usersService.create.mockImplementation(async (name, email, hashedPassword) => {
        expect(hashedPassword).not.toEqual('password123');
        expect(await bcrypt.compare('password123', hashedPassword)).toBe(true);
        return { id: '1', name, email, password: hashedPassword } as any;
      });

      const result = await authService.register({
        name: 'Jane',
        email: 'jane@example.com',
        password: 'password123',
      });

      expect(result.accessToken).toEqual('signed-jwt');
      expect(result.user).toEqual({ id: '1', name: 'Jane', email: 'jane@example.com' });
      expect(jwtService.sign).toHaveBeenCalledWith({ sub: '1', email: 'jane@example.com' });
    });
  });

  describe('login', () => {
    it('throws UnauthorizedException when the user does not exist', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login({ email: 'missing@example.com', password: 'password123' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('throws UnauthorizedException when the password does not match', async () => {
      const hashedPassword = await bcrypt.hash('correct-password', 10);
      usersService.findByEmail.mockResolvedValue({
        id: '1',
        name: 'Jane',
        email: 'jane@example.com',
        password: hashedPassword,
      } as any);

      await expect(
        authService.login({ email: 'jane@example.com', password: 'wrong-password' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('returns an access token when credentials are valid', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      usersService.findByEmail.mockResolvedValue({
        id: '1',
        name: 'Jane',
        email: 'jane@example.com',
        password: hashedPassword,
      } as any);

      const result = await authService.login({
        email: 'jane@example.com',
        password: 'password123',
      });

      expect(result.accessToken).toEqual('signed-jwt');
      expect(result.user.email).toEqual('jane@example.com');
    });
  });
});
