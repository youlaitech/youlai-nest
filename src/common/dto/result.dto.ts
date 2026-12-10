import { ApiProperty } from "@nestjs/swagger";

/**
 * 统一响应结构
 */
export class ResultDto {
  @ApiProperty({ description: "业务码，00000 表示成功", example: "00000" })
  code: string;

  @ApiProperty({ description: "提示信息", example: "成功" })
  msg: string;

  @ApiProperty({ description: "业务数据", nullable: true })
  data: unknown;
}
