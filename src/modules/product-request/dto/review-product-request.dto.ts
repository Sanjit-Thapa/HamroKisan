import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
export enum ReviewAction {
    APPROVE = 'approved',
    REJECT = 'rejected',
}


export class ReviewProductRequestDto {
    @IsNotEmpty()
    @IsEnum(ReviewAction)
    action: ReviewAction

    @IsOptional()
    @IsString()
    rejectionReason?: string
}
