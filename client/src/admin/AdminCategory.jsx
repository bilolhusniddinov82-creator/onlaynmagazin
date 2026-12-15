
import React, { useState, useEffect } from "react";
import { Button, Modal, Form, Input, Table } from "antd";
import { axiosInstanse } from "../api/axios";
import {
  EditTwoTone,
  DeleteTwoTone,
} from "@ant-design/icons";
import { useCookies } from "react-cookie";
import { toast } from "react-toastify";
import AdminChart from "./AdminChart";

const AdminCategory = () => {
  const [cookies] = useCookies(["token"]);
  const [data, setData] = useState([]);
  const [editID, setEditID] = useState(null);
  const [form] = Form.useForm();

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Modal open
  const showModal = () => {
    setEditID(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  // Modal close
  const handleCancel = () => {
    setIsModalOpen(false);
    setEditID(null);
    form.resetFields();
  };

  // GET ALL CATEGORY
  const getAllCatgory = async () => {
    try {
      const res = await axiosInstanse.get("/category");
      setData(res.data.allCategory || []);
    } catch (err) {
      toast.error("Category olishda xatolik!");
      console.log(err);
    }
  };

  useEffect(() => {
    getAllCatgory();
  }, []);

  // CREATE CATEGORY
  const createCatgery = async (values) => {
    try {
      await axiosInstanse.post("/category", values, {
        headers: {
          Authorization: `Bearer ${cookies.token}`,
        },
      });

      toast.success("Category yaratildi!");
      handleCancel();
      getAllCatgory();
    } catch (err) {
      toast.error("Category yaratishda xatolik!");
      console.log(err);
    }
  };

  // EDIT CATEGORY
  const setValueInputFn = (val) => {
    setEditID(val._id);

    form.setFieldsValue({
      title: val.title,
      desc: val.desc,
    });

    setIsModalOpen(true);
  };

  // UPDATE CATEGORY
  const updateCategory = async (values) => {
    try {
      await axiosInstanse.put(`/category/${editID}`, values, {
        headers: {
          Authorization: `Bearer ${cookies.token}`,
        },
      });

      toast.success("Category yangilandi!");

      handleCancel();
      getAllCatgory();
    } catch (err) {
      toast.error("Category yangilashda xatolik!");
      console.log(err);
    }
  };

  // DELETE CATEGORY
  const deleteCategory = async (val) => {
    try {
      await axiosInstanse.delete(`/category/${val._id}`, {
        headers: {
          Authorization: `Bearer ${cookies.token}`,
        },
      });

      toast.success("Category o'chirildi!");
      getAllCatgory();
    } catch (err) {
      toast.error("Category o'chirishda xatolik!");
      console.log(err);
    }
  };

  // FORM SUBMIT
  const onFinish = (values) => {
    if (editID) {
      updateCategory(values);
    } else {
      createCatgery(values);
    }
  };

  const onFinishFailed = (errorInfo) => {
    console.log("Failed:", errorInfo);
  };

  // TABLE COLUMNS
  const columns = [
    {
      title: "No",
      key: "index",
      render: (_, __, index) => index + 1,
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Description",
      dataIndex: "desc",
      key: "desc",
    },
    {
      title: "Edit",
      key: "edit",
      render: (_, record) => (
        <EditTwoTone
          style={{
            fontSize: "20px",
            cursor: "pointer",
          }}
          onClick={() => setValueInputFn(record)}
        />
      ),
    },
    {
      title: "Delete",
      key: "delete",
      render: (_, record) => (
        <DeleteTwoTone
          twoToneColor="red"
          style={{
            fontSize: "20px",
            cursor: "pointer",
          }}
          onClick={() => deleteCategory(record)}
        />
      ),
    },
  ];

  return (
    <>
      {/* OPEN MODAL */}
      <Button type="primary" onClick={showModal}>
        Open Modal
      </Button>

      {/* MODAL */}
      <Modal
        title={editID ? "Update Category" : "Create Category"}
        open={isModalOpen}
        onCancel={handleCancel}
        footer={false}
      >
        <Form
          form={form}
          name="basic"
          labelCol={{ span: 24 }}
          wrapperCol={{ span: 24 }}
          style={{ maxWidth: 600 }}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
          autoComplete="off"
        >
          <Form.Item
            label="Title"
            name="title"
            rules={[
              {
                required: true,
                message: "Please input your category title!",
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Description"
            name="desc"
            rules={[
              {
                required: true,
                message: "Please input your description!",
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              {editID ? "Yangilash" : "Yaratish"}
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* CATEGORY TABLE */}
      <Table
        rowKey="_id"
        dataSource={data}
        columns={columns}
        pagination={{
          pageSize: 8,
        }}
      />
       <AdminChart/>
    </>
  );
};

export default AdminCategory;
 