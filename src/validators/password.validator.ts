import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';

export function IsStrongPassword(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isStrongPassword',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (typeof value !== 'string') {
            return false;
          }

          // Check for at least one uppercase letter
          const hasUppercase = /[A-Z]/.test(value);
          
          // Check for at least one lowercase letter
          const hasLowercase = /[a-z]/.test(value);
          
          // Check for at least one number
          const hasNumber = /\d/.test(value);
          
          // Check for at least one special character
          const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value);

          return hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
        },
        defaultMessage(args: ValidationArguments) {
          return 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*()_+-=[]{};\'":|,.<>?/)';
        },
      },
    });
  };
}