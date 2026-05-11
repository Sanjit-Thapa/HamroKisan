import { IsNotEmpty, IsString, IsUUID } from "class-validator";

export class CreateProductRequestDto {

    @IsNotEmpty()
    @IsString()
    name: string

    @IsNotEmpty()
    @IsString()
    description?: string

    @IsUUID()
    @IsNotEmpty()
    categoryId: string

}