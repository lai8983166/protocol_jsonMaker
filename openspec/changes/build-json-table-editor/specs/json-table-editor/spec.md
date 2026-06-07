## ADDED Requirements

### Requirement: 首页入口
系统 SHALL 在首页提供创建新表格和打开表格两个主要操作入口。

#### Scenario: 创建新表格
- **WHEN** 用户点击“创建新表格”
- **THEN** 系统 SHALL 进入空表格编辑界面

#### Scenario: 打开表格
- **WHEN** 用户点击“打开表格”并选择有效 JSON 文件
- **THEN** 系统 SHALL 将 JSON 内容解析为可编辑表格并进入编辑界面

### Requirement: 表格格子展示与编辑
系统 SHALL 将表格表示为有序格子列表，并将每个格子展示为不可编辑的序号 label 加独立的内容编辑区。

#### Scenario: 展示格子序号和内容
- **WHEN** 表格中存在多个格子
- **THEN** 系统 SHALL 按当前顺序从 1 开始显示连续序号 label
- **THEN** 系统 SHALL 将内容显示在与序号 label 分离的编辑区域中

#### Scenario: 编辑格子内容
- **WHEN** 用户修改某个格子的内容
- **THEN** 系统 SHALL 保存该格子的内容并保持其当前顺序
- **THEN** 系统 MUST NOT 将序号 label 保存为格子内容的一部分

### Requirement: 空白区域右键菜单
系统 SHALL 允许用户在空表格或表格空白区域右键打开上下文菜单，并将目标位置视为表格末尾。

#### Scenario: 空表格右键插入
- **WHEN** 用户在空表格区域右键并选择插入格子
- **THEN** 系统 SHALL 在表格末尾新增一个可编辑格子

#### Scenario: 非空表格空白处右键插入
- **WHEN** 用户在非空表格的空白区域右键并选择插入格子
- **THEN** 系统 SHALL 在当前表格末尾新增一个可编辑格子

### Requirement: 格子右键插入
系统 SHALL 允许用户在已有格子上右键，并在该格子前方或后方插入新格子。

#### Scenario: 在格子前插入
- **WHEN** 用户右键某个已有格子并选择“在前插入”
- **THEN** 系统 SHALL 在该格子之前新增一个格子
- **THEN** 系统 SHALL 重新排列所有格子的显示序号

#### Scenario: 在格子后插入
- **WHEN** 用户右键某个已有格子并选择“在后插入”
- **THEN** 系统 SHALL 在该格子之后新增一个格子
- **THEN** 系统 SHALL 重新排列所有格子的显示序号

### Requirement: 格子移动到指定序号
系统 SHALL 允许用户将已有格子移动到指定序号位置。

#### Scenario: 移动到有效序号
- **WHEN** 用户右键某个已有格子并选择“移动到”后输入有效序号
- **THEN** 系统 SHALL 将该格子移动到目标序号对应的位置
- **THEN** 系统 SHALL 重新排列所有格子的显示序号

#### Scenario: 移动到无效序号
- **WHEN** 用户输入小于 1 或大于当前格子数量的目标序号
- **THEN** 系统 MUST 阻止移动并提示用户输入有效序号

### Requirement: JSON 导出
系统 SHALL 支持将当前表格导出为 JSON 文件，且每个格子的内容对应 JSON 数组中的一个元素。

#### Scenario: 导出非空表格
- **WHEN** 用户点击“导出 JSON”
- **THEN** 系统 SHALL 按当前格子顺序生成 JSON 数组
- **THEN** 系统 SHALL 将每个格子的内容写入对应数组元素

#### Scenario: 导出空表格
- **WHEN** 用户在空表格中点击“导出 JSON”
- **THEN** 系统 SHALL 导出空 JSON 数组

### Requirement: JSON 导入
系统 SHALL 支持从 JSON 文件导入表格数据，并允许导入后继续编辑和再次导出。

#### Scenario: 导入 JSON 数组
- **WHEN** 用户选择内容为 JSON 数组的文件
- **THEN** 系统 SHALL 将数组中的每个元素转换为一个表格格子
- **THEN** 系统 SHALL 按数组顺序生成连续显示序号

#### Scenario: 导入无效 JSON
- **WHEN** 用户选择无法解析为有效 JSON 数组的文件
- **THEN** 系统 MUST 显示错误提示
- **THEN** 系统 MUST 保持当前表格内容不变
