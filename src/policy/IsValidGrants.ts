import { registerDecorator, ValidationOptions } from 'class-validator';

export function IsValidGrants(validationOptions?: ValidationOptions) {
    return function (object: Object, propertyName: string) {
        registerDecorator({
            name: 'isValidGrants',
            target: object.constructor,
            propertyName,
            options: validationOptions,
            validator: {
                validate(value: any) {
                    if (typeof value !== 'object' || Array.isArray(value)) return false;
                    // minimal structure check
                    return Object.values(value).every((res: any) => typeof res === 'object');
                },
                defaultMessage() {
                    return 'grants must be a valid object mapping roles to permissions';
                },
            },
        });
    };
}
