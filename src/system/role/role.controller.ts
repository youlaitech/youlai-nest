import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  SetMetadata,
} from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Permissions } from "../../common/decorators/auth.decorator";
import { Log } from "../../common/decorators/log.decorator";
import { ActionTypeValue } from "../../common/enums/action-type.enum";
import { LogModuleValue } from "../../common/enums/log-module.enum";
import { RoleService } from "./role.service";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";
import { RoleQueryDto } from "./dto/role-query.dto";
import { ResultDto } from "../../common/dto/result.dto";

@ApiTags("03.角色接口")
@Controller("roles")
export class RoleController {
  constructor(private readonly rolesService: RoleService) {}

  @ApiOperation({ summary: "角色下拉列表" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Get("options")
  async getRoleOptions() {
    return await this.rolesService.getRoleOptions();
  }

  @ApiOperation({ summary: "角色编码下拉列表" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Get("code-options")
  async getRoleCodeOptions() {
    return await this.rolesService.getRoleCodeOptions();
  }

  @ApiOperation({ summary: "角色分页列表" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Get()
  @Permissions("sys:role:list")
  @SetMetadata("resource", "sys_role")
  async getRolePage(@Query() query: RoleQueryDto) {
    return await this.rolesService.getRolePage(query.pageNum, query.pageSize, query.keywords);
  }

  @ApiOperation({ summary: "新增角色" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Post()
  @Permissions("sys:role:create")
  async create(@Req() request, @Body() createRoleDto: CreateRoleDto) {
    await this.rolesService.saveRole({ ...createRoleDto });
    return { success: true };
  }

  @ApiOperation({ summary: "角色表单数据" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Get(":id/form")
  @Permissions("sys:role:update")
  async getRoleForm(@Param("id") id: string) {
    return await this.rolesService.getRoleForm(id);
  }

  @ApiOperation({ summary: "修改角色" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Put(":id")
  @Permissions("sys:role:update")
  async updateRole(@Param("id") id: string, @Body() updateRoleDto: UpdateRoleDto) {
    await this.rolesService.saveRole({ ...updateRoleDto, id });
    return { success: true };
  }

  @ApiOperation({ summary: "修改角色状态" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Put(":roleId/status")
  @Permissions("sys:role:update")
  async updateRoleStatus(@Param("roleId") roleId: string, @Query("status") status: number) {
    const success = await this.rolesService.updateRoleStatus(roleId, status);
    return { success };
  }

  @ApiOperation({ summary: "删除角色" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Log(LogModuleValue.ROLE, ActionTypeValue.DELETE)
  @Delete(":ids")
  @Permissions("sys:role:delete")
  async deleteRoles(@Param("ids") ids: string) {
    await this.rolesService.deleteRoles(ids);
    return { success: true };
  }

  @ApiOperation({ summary: "获取角色权限" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Get(":id/menu-ids")
  @Permissions("sys:role:update")
  async findMenuIds(@Param("id") roleId: string) {
    return await this.rolesService.getRoleMenuIds(roleId);
  }

  @ApiOperation({ summary: "角色分配权限" })
  @ApiOkResponse({ type: ResultDto, description: "成功" })
  @Log(LogModuleValue.ROLE, ActionTypeValue.GRANT)
  @Put(":id/menus")
  @Permissions("sys:role:assign")
  async updateMenus(@Param("id") id: string, @Body() menuIds: (string | number)[]): Promise<any> {
    const ids = (menuIds || []).map((v) => v.toString());
    return await this.rolesService.updateMenus(id, ids);
  }
}
