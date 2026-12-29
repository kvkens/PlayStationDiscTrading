import { Upload } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import api from '../api';

// 单图上传（封面）：value 为图片 URL 字符串
export function CoverUpload({ value, onChange }) {
  const fileList = value ? [{ uid: value, name: 'cover', status: 'done', url: value }] : [];
  return (
    <Upload
      listType="picture-card"
      fileList={fileList}
      maxCount={1}
      accept="image/*"
      customRequest={async ({ file, onSuccess, onError }) => {
        try {
          const res = await api.uploadImage(file);
          onChange?.(res.url);
          onSuccess?.(res);
        } catch (e) {
          onError?.(e);
        }
      }}
      onRemove={() => onChange?.('')}
    >
      {value ? null : (
        <div>
          <PlusOutlined />
          <div style={{ marginTop: 8 }}>上传封面</div>
        </div>
      )}
    </Upload>
  );
}

// 多图上传（图集）：value 为图片 URL 数组
export function ImagesUpload({ value = [], onChange }) {
  const fileList = (value || []).map((url, idx) => ({
    uid: `${url}-${idx}`,
    name: `img-${idx}`,
    status: 'done',
    url,
  }));

  return (
    <Upload
      listType="picture-card"
      fileList={fileList}
      multiple
      accept="image/*"
      customRequest={async ({ file, onSuccess, onError }) => {
        try {
          const res = await api.uploadImage(file);
          onChange?.([...(value || []), res.url]);
          onSuccess?.(res);
        } catch (e) {
          onError?.(e);
        }
      }}
      onRemove={(file) => {
        onChange?.((value || []).filter((u) => u !== file.url));
      }}
    >
      {fileList.length >= 6 ? null : (
        <div>
          <PlusOutlined />
          <div style={{ marginTop: 8 }}>上传图片</div>
        </div>
      )}
    </Upload>
  );
}
