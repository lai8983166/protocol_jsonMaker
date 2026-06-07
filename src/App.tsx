import { UploadOutlined } from '@ant-design/icons';
import { App as AntApp, Button, Layout, Typography, Upload } from 'antd';
import type { UploadProps } from 'antd';
import { useRef, useState } from 'react';
import { EditorPage } from './pages/EditorPage';
import type { TableCell } from './types/table';
import { parseJsonTable } from './utils/jsonTable';

type View = 'home' | 'editor';

const readFileText = (file: File) => file.text();

export default function App() {
  const { message } = AntApp.useApp();
  const [view, setView] = useState<View>('home');
  const [cells, setCells] = useState<TableCell[]>([]);
  const [sourceName, setSourceName] = useState('未命名表格');
  const uploadKeyRef = useRef(0);

  const openCells = (nextCells: TableCell[], name: string) => {
    setCells(nextCells);
    setSourceName(name);
    setView('editor');
  };

  const handleCreate = () => {
    openCells([], '新建表格');
  };

  const handleFile: UploadProps['beforeUpload'] = async (file) => {
    try {
      const text = await readFileText(file);
      const parsedCells = parseJsonTable(text);
      openCells(parsedCells, file.name);
      message.success(`已打开 ${file.name}`);
    } catch (error) {
      message.error(error instanceof Error ? error.message : '打开 JSON 失败');
    } finally {
      uploadKeyRef.current += 1;
    }

    return Upload.LIST_IGNORE;
  };

  if (view === 'editor') {
    return (
      <EditorPage
        cells={cells}
        sourceName={sourceName}
        onCellsChange={setCells}
        onBack={() => setView('home')}
        onOpenFile={handleFile}
      />
    );
  }

  return (
    <Layout className="app-shell">
      <main className="home-view">
        <section className="home-panel" aria-labelledby="app-title">
          <div>
            <Typography.Title id="app-title" level={1}>
              JSON 表格编辑器
            </Typography.Title>
            <Typography.Paragraph className="home-subtitle">
              创建、打开、编辑并导出有序 JSON 表格。
            </Typography.Paragraph>
          </div>

          <div className="home-actions">
            <Button type="primary" size="large" onClick={handleCreate}>
              创建新表格
            </Button>
            <Upload
              key={uploadKeyRef.current}
              accept=".json,application/json"
              beforeUpload={handleFile}
              showUploadList={false}
            >
              <Button size="large" icon={<UploadOutlined />}>
                打开表格
              </Button>
            </Upload>
          </div>
        </section>
      </main>
    </Layout>
  );
}
