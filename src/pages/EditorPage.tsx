import {
  ArrowLeftOutlined,
  DownloadOutlined,
  FileTextOutlined,
  PlusOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  App as AntApp,
  Button,
  Dropdown,
  Empty,
  Input,
  InputNumber,
  Layout,
  MenuProps,
  Modal,
  Space,
  Tooltip,
  Typography,
  Upload,
} from 'antd';
import type { UploadProps } from 'antd';
import { type MouseEvent, useMemo, useState } from 'react';
import type { TableCell } from '../types/table';
import {
  createCell,
  insertCell,
  moveCellToSequence,
  updateCellContent,
  withSequenceLabels,
} from '../utils/cellOperations';
import { downloadJson } from '../utils/jsonTable';

interface EditorPageProps {
  cells: TableCell[];
  sourceName: string;
  onCellsChange: (cells: TableCell[]) => void;
  onBack: () => void;
  onOpenFile: UploadProps['beforeUpload'];
}

interface ContextState {
  open: boolean;
  x: number;
  y: number;
  targetIndex: number;
  targetKind: 'blank' | 'cell';
}

const emptyContext: ContextState = {
  open: false,
  x: 0,
  y: 0,
  targetIndex: 0,
  targetKind: 'blank',
};

export function EditorPage({
  cells,
  sourceName,
  onCellsChange,
  onBack,
  onOpenFile,
}: EditorPageProps) {
  const { message } = AntApp.useApp();
  const [context, setContext] = useState<ContextState>(emptyContext);
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [moveIndex, setMoveIndex] = useState<number | null>(null);
  const [targetSequence, setTargetSequence] = useState<number | null>(null);

  const numberedCells = useMemo(() => withSequenceLabels(cells), [cells]);

  const closeContext = () => {
    setContext((current) => ({ ...current, open: false }));
  };

  const openBlankContext = (event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    setContext({
      open: true,
      x: event.clientX,
      y: event.clientY,
      targetIndex: cells.length,
      targetKind: 'blank',
    });
  };

  const openCellContext = (event: MouseEvent<HTMLDivElement>, index: number) => {
    event.preventDefault();
    event.stopPropagation();
    setContext({
      open: true,
      x: event.clientX,
      y: event.clientY,
      targetIndex: index,
      targetKind: 'cell',
    });
  };

  const handleInsert = (position: 'before' | 'after') => {
    const targetIndex = context.targetKind === 'blank' ? cells.length : context.targetIndex;
    const nextPosition = context.targetKind === 'blank' ? 'before' : position;
    onCellsChange(insertCell(cells, targetIndex, nextPosition, createCell()));
    closeContext();
  };

  const openMoveModal = () => {
    if (context.targetKind !== 'cell') {
      return;
    }

    setMoveIndex(context.targetIndex);
    setTargetSequence(context.targetIndex + 1);
    setMoveModalOpen(true);
    closeContext();
  };

  const confirmMove = () => {
    if (moveIndex === null || targetSequence === null) {
      return;
    }

    try {
      onCellsChange(moveCellToSequence(cells, moveIndex, targetSequence));
      setMoveModalOpen(false);
      setMoveIndex(null);
      setTargetSequence(null);
    } catch (error) {
      message.error(error instanceof Error ? error.message : '移动失败');
    }
  };

  const handleExport = () => {
    downloadJson(cells);
    message.success('已导出 JSON');
  };

  const menuItems: MenuProps['items'] = [
    {
      key: 'before',
      label: '在前插入',
      icon: <PlusOutlined />,
      onClick: () => handleInsert('before'),
    },
    {
      key: 'after',
      label: '在后插入',
      icon: <PlusOutlined />,
      onClick: () => handleInsert('after'),
    },
    ...(context.targetKind === 'cell'
      ? [
          {
            key: 'move',
            label: '移动到',
            icon: <FileTextOutlined />,
            onClick: openMoveModal,
          },
        ]
      : []),
  ];

  return (
    <Layout className="app-shell editor-shell">
      <header className="editor-toolbar">
        <Space size="middle" align="center">
          <Tooltip title="返回首页">
            <Button icon={<ArrowLeftOutlined />} onClick={onBack} />
          </Tooltip>
          <div className="file-meta">
            <Typography.Text strong>{sourceName}</Typography.Text>
            <Typography.Text type="secondary">{cells.length} 个格子</Typography.Text>
          </div>
        </Space>

        <Space>
          <Upload accept=".json,application/json" beforeUpload={onOpenFile} showUploadList={false}>
            <Button icon={<UploadOutlined />}>打开 JSON</Button>
          </Upload>
          <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport}>
            导出 JSON
          </Button>
        </Space>
      </header>

      <main className="editor-main">
        <div className="editor-canvas" onContextMenu={openBlankContext}>
          {numberedCells.length === 0 ? (
            <div className="empty-state">
              <Empty description="右键空白处插入第一个格子" />
            </div>
          ) : (
            <div className="cell-list">
              {numberedCells.map((cell, index) => (
                <div
                  className="table-cell-row"
                  key={cell.id}
                  onContextMenu={(event) => openCellContext(event, index)}
                >
                  <div className="sequence-label" aria-label={`序号 ${cell.sequence}`}>
                    #{cell.sequence}
                  </div>
                  <Input.TextArea
                    autoSize={{ minRows: 1, maxRows: 6 }}
                    value={cell.content}
                    placeholder="输入内容"
                    onChange={(event) =>
                      onCellsChange(updateCellContent(cells, cell.id, event.target.value))
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <Dropdown
          menu={{ items: menuItems }}
          open={context.open}
          trigger={['contextMenu']}
          onOpenChange={(open) => {
            if (!open) {
              closeContext();
            }
          }}
        >
          <div
            className="context-anchor"
            style={{
              left: context.x,
              top: context.y,
            }}
          />
        </Dropdown>
      </main>

      <Modal
        title="移动到序号"
        open={moveModalOpen}
        okText="确定"
        cancelText="取消"
        onOk={confirmMove}
        onCancel={() => setMoveModalOpen(false)}
      >
        <Space direction="vertical" className="move-form">
          <Typography.Text type="secondary">请输入 1 到 {cells.length} 之间的序号。</Typography.Text>
          <InputNumber
            min={1}
            max={cells.length}
            precision={0}
            value={targetSequence}
            onChange={(value) => setTargetSequence(value)}
            className="move-input"
          />
        </Space>
      </Modal>
    </Layout>
  );
}
