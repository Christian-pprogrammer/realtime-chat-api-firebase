import { IsArray, IsString } from "class-validator";

export class CreateChatDto {
  @IsArray()
  @IsString({ each: true })
  participantUids: string[];
}