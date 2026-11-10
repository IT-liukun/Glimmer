-- 微光业务库初始化。
-- 表对应《产品需求文档》第 8 节的对象。多对多关系单独建关联表。
-- 重复执行会删除同名表，只用于空库初始化。

CREATE DATABASE IF NOT EXISTS glimmer
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;

USE glimmer;

SET NAMES utf8mb4;


-- 捐赠人。身份键是平台 + 平台用户 ID。编号创建后不能改。
DROP TABLE IF EXISTS donor;

CREATE TABLE donor (
  donor_no CHAR(15) NOT NULL COMMENT '编号，JKR + 年月日 + 4 位当日流水',
  platform_code VARCHAR(16) NOT NULL COMMENT '平台',
  platform_user_id VARCHAR(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL COMMENT '平台用户 ID，区分大小写，最长 64',
  anonymous TINYINT NOT NULL DEFAULT 1 COMMENT '是否匿名：1 是，0 否',
  name VARCHAR(64) NULL COMMENT '姓名。未匿名且为空时，公开显示为「{平台}捐赠人」',
  bio VARCHAR(200) NOT NULL DEFAULT '' COMMENT '个人说明，不超过 200 字',
  phone CHAR(11) NULL COMMENT '手机号。捐赠人不能改，批量导入善款有值时更新',
  edited_at DATETIME NULL COMMENT '用户修改时间。有值表示用户已修改。管理人员更正后清空',
  PRIMARY KEY (donor_no),
  UNIQUE KEY uk_donor_identity (platform_code, platform_user_id),
  CONSTRAINT fk_donor_platform FOREIGN KEY (platform_code) REFERENCES cfg_platform (code),
  CONSTRAINT ck_donor_phone CHECK (phone IS NULL OR phone REGEXP '^1[0-9]{10}$')
) COMMENT '捐赠人';


-- 受助人。编号 加密保存，查找用散列，列表用打码值。
DROP TABLE IF EXISTS beneficiary;

CREATE TABLE beneficiary (
  id_hash CHAR(64) NOT NULL COMMENT '规范化后的id 散列，用于精确匹配',
  name VARCHAR(64) NOT NULL COMMENT '姓名',
  id_cipher VARBINARY(512) NOT NULL COMMENT '唯一 ID 密文',
  id_mask VARCHAR(32) NOT NULL COMMENT '唯一 ID 打码，保留前 3 位和后 4 位',
  note VARCHAR(500) NOT NULL DEFAULT '' COMMENT '备注，仅管理人员可见',
  updated_on DATE NOT NULL COMMENT '最近一次保存档案的日期',
  PRIMARY KEY (id_hash),
  KEY idx_beneficiary_updated (updated_on)
) COMMENT '受益人';


-- 登录身份。一个手机号一条。受益人最多一个，解除时把 id_hash 清空。
-- 管理员是这条记录上的标识，没有姓名。预先录入手机号，密码可以还没有。不再担任时把 is_admin 改为 0，至少保留一名。
DROP TABLE IF EXISTS login_account;

CREATE TABLE login_account (
  phone CHAR(11) NOT NULL COMMENT '手机号',
  password_hash VARCHAR(255) NULL COMMENT '密码散列。验证码首次登录时可以还没有密码',
  password_hint VARCHAR(100) NULL COMMENT '密码提示。不是密码，留空表示不保留',
  created_at DATETIME NOT NULL COMMENT '创建时间。预先录入或首次验证码登录时写入',
  last_login_at DATETIME NULL COMMENT '最近登录时间。还没登录过为空',
  is_admin TINYINT NOT NULL DEFAULT 0 COMMENT '是否管理员：1 是，0 否',
  id_hash CHAR(64) NULL COMMENT '绑定的受益人。清空即解除',
  PRIMARY KEY (phone),
  KEY idx_login_beneficiary (id_hash),
  CONSTRAINT fk_login_beneficiary FOREIGN KEY (id_hash) REFERENCES beneficiary (id_hash),
  CONSTRAINT ck_login_phone CHECK (phone REGEXP '^1[0-9]{10}$'),
  CONSTRAINT ck_login_admin CHECK (is_admin IN (0, 1))
) COMMENT '登录身份';


-- 登录身份认领的捐款人。没有状态，解除就是删除这一行。
DROP TABLE IF EXISTS login_donor;

CREATE TABLE login_donor (
  phone CHAR(11) NOT NULL COMMENT '登录身份',
  donor_no CHAR(15) NOT NULL COMMENT '捐款人',
  PRIMARY KEY (phone, donor_no),
  KEY idx_login_donor_donor (donor_no),
  CONSTRAINT fk_login_donor_account FOREIGN KEY (phone) REFERENCES login_account (phone),
  CONSTRAINT fk_login_donor_donor FOREIGN KEY (donor_no) REFERENCES donor (donor_no)
) COMMENT '登录身份与捐款人';


-- 项目。不能删除。超支不另存，开销合计大于善款合计即为超支。
DROP TABLE IF EXISTS project;

CREATE TABLE project (
  project_no CHAR(14) NOT NULL COMMENT '编号，XM + 年月日 + 4 位当日流水',
  name VARCHAR(50) NOT NULL COMMENT '名称，不超过 50 字',
  summary VARCHAR(200) NOT NULL COMMENT '简介，不超过 200 字',
  start_date DATE NOT NULL COMMENT '开始日期',
  status VARCHAR(16) NOT NULL DEFAULT 'ongoing' COMMENT '状态：ongoing 进行中、completed 已完成、closed 已关闭',
  income_amount DECIMAL(14, 2) NOT NULL DEFAULT 0 COMMENT '善款合计。绑定、解除、作废时重算',
  expense_amount DECIMAL(14, 2) NOT NULL DEFAULT 0 COMMENT '开销合计。登记、编辑、删除开销时重算',
  balance_amount DECIMAL(14, 2) AS (income_amount - expense_amount) STORED COMMENT '结余',
  PRIMARY KEY (project_no),
  KEY idx_project_start (start_date),
  KEY idx_project_status_start (status, start_date),
  CONSTRAINT ck_project_status CHECK (status IN ('ongoing', 'completed', 'closed')),
  CONSTRAINT ck_project_income CHECK (income_amount >= 0),
  CONSTRAINT ck_project_expense CHECK (expense_amount >= 0)
) COMMENT '项目';


-- 受益人加入项目。没有状态，移除就是删除这一行。同一对只能有一条。
DROP TABLE IF EXISTS project_beneficiary;

CREATE TABLE project_beneficiary (
  project_no CHAR(14) NOT NULL COMMENT '项目',
  id_hash CHAR(64) NOT NULL COMMENT '受益人',
  PRIMARY KEY (project_no, id_hash),
  KEY idx_project_beneficiary_person (id_hash),
  CONSTRAINT fk_project_beneficiary_project FOREIGN KEY (project_no) REFERENCES project (project_no),
  CONSTRAINT fk_project_beneficiary_person FOREIGN KEY (id_hash) REFERENCES beneficiary (id_hash)
) COMMENT '受益人项目关联';


-- 还在列表中的善款。没有状态，项目为空就是尚未安排。
DROP TABLE IF EXISTS gift;

CREATE TABLE gift (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  order_no VARCHAR(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL COMMENT '订单编号。还在列表中的编号唯一，作废后可以重新录入',
  donor_no CHAR(15) NOT NULL COMMENT '捐款人',
  amount DECIMAL(12, 2) NOT NULL COMMENT '金额，大于 0，最多两位小数',
  gift_date DATE NOT NULL COMMENT '捐款日期',
  project_no CHAR(14) NULL COMMENT '项目。空表示尚未安排，清空即解除绑定',
  PRIMARY KEY (id),
  UNIQUE KEY uk_gift_order (order_no),
  KEY idx_gift_donor_date (donor_no, gift_date),
  KEY idx_gift_project (project_no),
  KEY idx_gift_date (gift_date),
  CONSTRAINT fk_gift_donor FOREIGN KEY (donor_no) REFERENCES donor (donor_no),
  CONSTRAINT fk_gift_project FOREIGN KEY (project_no) REFERENCES project (project_no),
  CONSTRAINT ck_gift_amount CHECK (amount > 0)
) COMMENT '善款';


-- 作废善款。从善款表移入，不再挂项目。同一订单编号可以作废多次，每次保留一行。
DROP TABLE IF EXISTS voided_gift;

CREATE TABLE voided_gift (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  order_no VARCHAR(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL COMMENT '原订单编号。允许重复',
  donor_no CHAR(15) NOT NULL COMMENT '原捐款人',
  amount DECIMAL(12, 2) NOT NULL COMMENT '原金额',
  gift_date DATE NOT NULL COMMENT '原捐款日期',
  voided_at DATETIME NOT NULL COMMENT '作废时间',
  remark VARCHAR(500) NOT NULL COMMENT '备注，内容为作废原因',
  PRIMARY KEY (id),
  KEY idx_voided_order (order_no),
  KEY idx_voided_donor (donor_no),
  KEY idx_voided_at (voided_at),
  KEY idx_voided_gift_date (gift_date),
  CONSTRAINT fk_voided_donor FOREIGN KEY (donor_no) REFERENCES donor (donor_no),
  CONSTRAINT ck_voided_amount CHECK (amount > 0),
  CONSTRAINT ck_voided_remark CHECK (CHAR_LENGTH(remark) > 0)
) COMMENT '作废善款';


-- 开销类别。名称可以改。编码写入开销后不改。
DROP TABLE IF EXISTS expense_category;

CREATE TABLE expense_category (
  code VARCHAR(16) NOT NULL COMMENT '类别编码',
  name VARCHAR(32) NOT NULL COMMENT '类别名称',
  PRIMARY KEY (code)
) COMMENT '开销类别';

INSERT INTO expense_category (code, name) VALUES
  ('supplies', '物资采购'),
  ('travel', '交通食宿'),
  ('subsidy', '人员补贴'),
  ('other', '其他');


-- 项目开销。没有状态，删除就是删掉这一行，并重算项目开销合计。
DROP TABLE IF EXISTS project_expense;

CREATE TABLE project_expense (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  expense_no CHAR(14) NOT NULL COMMENT '编号，KX + 年月日 + 4 位当日流水',
  project_no CHAR(14) NOT NULL COMMENT '项目',
  expense_date DATE NOT NULL COMMENT '开销日期',
  category_code VARCHAR(16) NOT NULL COMMENT '类别',
  amount DECIMAL(12, 2) NOT NULL COMMENT '金额，大于 0，最多两位小数',
  note VARCHAR(500) NOT NULL COMMENT '说明',
  PRIMARY KEY (id),
  UNIQUE KEY uk_expense_no (expense_no),
  KEY idx_expense_project_date (project_no, expense_date),
  CONSTRAINT fk_expense_project FOREIGN KEY (project_no) REFERENCES project (project_no),
  CONSTRAINT fk_expense_category FOREIGN KEY (category_code) REFERENCES expense_category (code),
  CONSTRAINT ck_expense_amount CHECK (amount > 0),
  CONSTRAINT ck_expense_note CHECK (CHAR_LENGTH(note) > 0)
) COMMENT '项目开销';


-- 项目进展。图片是按顺序排列的路径数组，没有图片时为 []。删除进展后，程序再按这些路径删除文件。
DROP TABLE IF EXISTS project_progress;

CREATE TABLE project_progress (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  progress_no CHAR(14) NOT NULL COMMENT '编号，JZ + 年月日 + 4 位当日流水',
  project_no CHAR(14) NOT NULL COMMENT '项目',
  progress_date DATE NOT NULL COMMENT '日期',
  title VARCHAR(100) NOT NULL COMMENT '标题',
  body VARCHAR(500) NOT NULL COMMENT '正文，不超过 500 字',
  images JSON NOT NULL DEFAULT (JSON_ARRAY()) COMMENT '图片相对路径，按数组顺序展示',
  PRIMARY KEY (id),
  UNIQUE KEY uk_progress_no (progress_no),
  KEY idx_progress_project_date (project_no, progress_date),
  CONSTRAINT fk_progress_project FOREIGN KEY (project_no) REFERENCES project (project_no),
  CONSTRAINT ck_progress_title CHECK (CHAR_LENGTH(title) > 0),
  CONSTRAINT ck_progress_body CHECK (CHAR_LENGTH(body) > 0),
  CONSTRAINT ck_progress_images CHECK (JSON_TYPE(images) = 'ARRAY')
) COMMENT '项目进展';


-- 整批成功后保存的原文件。导入和作废分目录。
DROP TABLE IF EXISTS import_file;

CREATE TABLE import_file (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  kind VARCHAR(8) NOT NULL COMMENT '目录：import 导入成功，void 作废成功',
  file_name VARCHAR(255) NOT NULL COMMENT '原文件名',
  file_path VARCHAR(255) NOT NULL COMMENT '存放位置',
  row_count INT UNSIGNED NOT NULL COMMENT '成功行数',
  created_at DATETIME NOT NULL COMMENT '保存时间',
  PRIMARY KEY (id),
  KEY idx_import_file_kind_time (kind, created_at),
  CONSTRAINT ck_import_file_kind CHECK (kind IN ('import', 'void')),
  CONSTRAINT ck_import_file_rows CHECK (row_count > 0 AND row_count <= 500)
) COMMENT '导入文档';
