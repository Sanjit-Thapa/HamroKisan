import { isNotEmpty, IsNotEmpty, IsOptional, IsString, isString, IsUUID } from 'class-validator';
export class CreateProductDto {

    @IsNotEmpty()
    @IsString() 
    name: string;


    @IsOptional()
    @IsString()
    description?: string;

    @IsUUID()
    @IsNotEmpty()
    categoryId: string;
}