import { PartialType,OmitType } from "@nestjs/mapped-types";
import { CreateExpertProfileDto } from "./submit-expert-profile.dto";

export class UpdateContactInfoDto extends PartialType(
  CreateExpertProfileDto
) {}