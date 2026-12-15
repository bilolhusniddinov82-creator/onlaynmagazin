
import React, { useState, useEffect } from "react";
import { Button, Modal, Form, Input, Table, InputNumber } from "antd";
import { axiosInstanse } from "../api/axios";
import { EditTwoTone, DeleteTwoTone } from "@ant-design/icons";
import { useCookies } from "react-cookie";
import { toast } from "react-toastify";

const AdminUsers = () => {
  const [cookies] = useCookies(["token"]);
  const [data, setData] = useState([]);
  const [editID, setEditID] = useState(null);
  const [form] = Form.useForm();

  const [isModalOpen, setIsModalOpen] = useState(false);

  // MODAL OPEN
  const showModal = () => {
    setEditID(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  // MODAL CLOSE
  const handleCancel = () => {
    setIsModalOpen(false);
    setEditID(null);
    form.resetFields();
  };

  // GET ALL PRODUCT
  const getAllUser = async () => {
    try {
      const res = await axiosInstanse.get("/product");
      setData(res.data.allProducts || []);
    } catch (err) {
      toast.error("Product olishda xatolik!");
      console.log(err);
    }
  };

  useEffect(() => {
    getAllUser();
  }, []);

  // CREATE PRODUCT
  const createProduct = async (values) => {
    try {
      await axiosInstanse.post("/product", values, {
        headers: {
          Authorization: `Bearer ${cookies.token}`,
        },
      });

      toast.success("Product yaratildi!");
      handleCancel();
      getAllUser();
    } catch (err) {
      toast.error("Product yaratishda xatolik!");
      console.log(err);
    }
  };

  // EDIT PRODUCT
  const setValueInputFn = (val) => {
    setEditID(val._id);

    form.setFieldsValue({
      title: val.title,
      desc: val.desc,
      img_url: val.img_url,
      price: val.price,
    });

    setIsModalOpen(true);
  };

  // UPDATE PRODUCT
  const updateProduct = async (values) => {
    try {
      await axiosInstanse.put(`/product/${editID}`, values, {
        headers: {
          Authorization: `Bearer ${cookies.token}`,
        },
      });

      toast.success("Product yangilandi!");
      handleCancel();
      getAllUser();
    } catch (err) {
      toast.error("Product yangilashda xatolik!");
      console.log(err);
    }
  };

  // DELETE PRODUCT
  const deleteProduct = async (val) => {
    try {
      await axiosInstanse.delete(`/product/${val._id}`, {
        headers: {
          Authorization: `Bearer ${cookies.token}`,
        },
      });

      toast.success("Product o'chirildi!");
      getAllUser();
    } catch (err) {
      toast.error("Product o'chirishda xatolik!");
      console.log(err);
    }
  };

  // FORM SUBMIT
  const onFinish = (values) => {
    if (editID) {
      updateProduct(values);
    } else {
      createProduct(values);
    }
  };

  // TABLE COLUMNS
  const columns = [
    {
      title: "No",
      key: "index",
      render: (_, __, index) => index + 1,
    },
    
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Age",
      dataIndex: "age",
      key: "age",
    },
    {
      title: "Password",
      dataIndex: "password",
      key: "password",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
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
          onClick={() => deleteProduct(record)}
        />
      ),
    },
  ];

  return (
    <>
      <Button type="primary" onClick={showModal}>
        Open Modal
      </Button>

      <Modal
        title={editID ? "Update Product" : "Create Product"}
        open={isModalOpen}
        onCancel={handleCancel}
        footer={false}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          autoComplete="off"
        >
          <Form.Item
            label="Image URL"
            name="img_url"
            rules={[
              {
                required: true,
                message: "Please input product image URL!",
              },
            ]}
          >
            <Input placeholder="Image URL kiriting" />
          </Form.Item>

          <Form.Item
            label="Title"
            name="title"
            rules={[
              {
                required: true,
                message: "Please input product title!",
              },
            ]}
          >
            <Input placeholder="Product nomini kiriting" />
          </Form.Item>

          <Form.Item
            label="Price"
            name="price"
            rules={[
              {
                required: true,
                message: "Please input product price!",
              },
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              min={0}
              placeholder="Narxini kiriting"
            />
          </Form.Item>

          <Form.Item
            label="Description"
            name="desc"
            rules={[
              {
                required: true,
                message: "Please input product description!",
              },
            ]}
          >
            <Input.TextArea rows={4} placeholder="Description kiriting" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              {editID ? "Yangilash" : "Yaratish"}
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Table
        rowKey="_id"
        dataSource={data}
        columns={columns}
        pagination={{
          pageSize: 8,
        }}
      />
    </>
  );
};

export default AdminUsers;
