-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 19, 2026 at 09:25 AM
-- Server version: 10.4.27-MariaDB
-- PHP Version: 7.4.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `employee_exit`
--

-- --------------------------------------------------------

--
-- Table structure for table `tbl_leaders`
--

CREATE TABLE `tbl_leaders` (
  `id` int(11) NOT NULL,
  `category` enum('sewak','sanghrakshak') NOT NULL,
  `emp_code` varchar(20) DEFAULT '',
  `member_name` varchar(150) DEFAULT NULL,
  `sangh_name` varchar(200) DEFAULT NULL,
  `sangh_code` varchar(20) DEFAULT '',
  `sort_order` int(11) DEFAULT 0,
  `is_active` tinyint(4) DEFAULT 1,
  `added_by` varchar(20) DEFAULT NULL,
  `added_on` datetime DEFAULT NULL,
  `updated_by` varchar(20) DEFAULT NULL,
  `updated_on` datetime DEFAULT NULL,
  `version` int(11) DEFAULT 1,
  `effective_date` date DEFAULT NULL,
  `esign_by` varchar(20) DEFAULT NULL,
  `esign_on` datetime DEFAULT NULL,
  `esign_name` varchar(100) DEFAULT NULL,
  `esign_designation` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `tbl_leaders`
--

INSERT INTO `tbl_leaders` (`id`, `category`, `emp_code`, `member_name`, `sangh_name`, `sangh_code`, `sort_order`, `is_active`, `added_by`, `added_on`, `updated_by`, `updated_on`, `version`, `effective_date`, `esign_by`, `esign_on`, `esign_name`, `esign_designation`) VALUES
(1, 'sewak', 'M00130', 'Ved Krishna', 'Core Teams', 'CT', 1, 0, 'M00130', '2026-06-06 12:19:27', NULL, NULL, 1, '2025-04-26', NULL, NULL, NULL, NULL),
(2, 'sewak', 'M01300', 'Mayank Jindal', 'Seva Sangh', 'SS1', 2, 0, 'M00130', '2026-06-06 12:19:27', NULL, NULL, 1, '2025-04-26', NULL, NULL, NULL, NULL),
(3, 'sewak', 'M01079', 'Neetika Suryawanshi', 'Seva Sangh', 'SS1', 3, 0, 'M00130', '2026-06-06 12:19:27', NULL, NULL, 1, '2025-04-26', NULL, NULL, NULL, NULL),
(4, 'sewak', 'C00109', 'Shubham Tibrewal', 'Compostable Vyapar Sangh', 'CVS', 4, 0, 'M00130', '2026-06-06 12:19:27', NULL, NULL, 1, '2025-04-26', NULL, NULL, NULL, NULL),
(5, 'sewak', 'M01290', 'Dr. Yogesh Sonavane', 'Nav Srijan Seva Sangh', 'NSS', 5, 0, 'M00130', '2026-06-06 12:19:27', NULL, '2026-06-11 16:19:28', 1, '2025-04-26', NULL, NULL, NULL, NULL),
(6, 'sewak', 'M01267', 'Sakshi Chandak', 'Nav Srijan Seva Sangh', 'NSS', 6, 0, 'M00130', '2026-06-06 12:19:27', NULL, NULL, 1, '2025-04-26', NULL, NULL, NULL, NULL),
(7, 'sewak', 'M01175', 'Pranay Pasricha', 'Communication Seva Sangh', 'CSS', 7, 0, 'M00130', '2026-06-06 12:19:27', NULL, NULL, 1, '2025-04-26', NULL, NULL, NULL, NULL),
(8, 'sewak', 'C00117', 'Vibha Yadav', 'Manav Vikas Sangh', 'MVS', 8, 0, 'M00130', '2026-06-06 12:19:27', NULL, NULL, 1, '2025-04-26', NULL, NULL, NULL, NULL),
(9, 'sewak', 'M00127', 'Manoj Kumar Maurya', 'Seva Sangh', 'SS1', 9, 0, 'M00130', '2026-06-06 12:19:27', NULL, '2026-06-11 16:19:28', 1, '2025-04-26', NULL, NULL, NULL, NULL),
(10, 'sewak', 'M00727', 'Gautam  Ghosh', 'Seva Sangh', 'SS1', 10, 0, 'M00130', '2026-06-06 12:19:27', NULL, '2026-06-11 16:19:28', 1, '2025-04-26', NULL, NULL, NULL, NULL),
(11, 'sewak', 'M00637', 'Narendra Agrawal', 'Seva Sangh', 'SS1', 11, 0, 'M00130', '2026-06-06 12:19:27', NULL, '2026-06-11 16:19:28', 1, '2025-04-26', NULL, NULL, NULL, NULL),
(12, 'sewak', 'M00792', 'Shailesh Singh', 'Seva Sangh', 'SS1', 12, 0, 'M00130', '2026-06-06 12:19:27', NULL, NULL, 1, '2025-04-26', NULL, NULL, NULL, NULL),
(13, 'sewak', 'M00151', 'Ujjwal Agarwal', 'Seva Sangh', 'SS1', 13, 0, 'M00130', '2026-06-06 12:19:27', NULL, NULL, 1, '2025-04-26', NULL, NULL, NULL, NULL),
(14, 'sewak', 'M01156', 'Deepak Kumar Ramsundar Pandey', 'Yojana Seva Sangh', 'YSS', 14, 0, 'M00130', '2026-06-06 12:19:27', NULL, '2026-06-11 16:19:28', 1, '2025-04-26', NULL, NULL, NULL, NULL),
(16, 'sanghrakshak', 'M01157', 'Vijay Singh', 'Kachcha Mall Vyapar Sangh', 'KMVS', 1, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:12', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(17, 'sanghrakshak', 'M01255', 'Sudhir Kumar', 'Paper Roll Vyapar Sangh', 'PRVS1', 2, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:12', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(18, 'sanghrakshak', 'M01071', 'Jagrati Bohara', 'Paper Roll Vyapar Sangh', 'PRVS2', 3, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(19, 'sanghrakshak', 'M01275', 'Jagjeet Singh Khanna', 'Paper Roll Vyapar Sangh', 'PRVS3', 4, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(20, 'sanghrakshak', 'M00644', 'Manish Kumar Jaiswal', 'Finishing Vyapar Sangh', 'FVS', 5, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(21, 'sanghrakshak', 'M00865', 'Abhishek Singh', 'Pulp Vyapar Sangh', 'PVS', 6, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:12', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(22, 'sanghrakshak', 'M00559', 'Ashok Kumar Mishra', 'Kagaz Vyapar Sangh', 'KVS', 7, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(23, 'sanghrakshak', 'M01210', 'Maheswaram Deela Chary', 'Urja Vyapar Sangh', 'UVS', 8, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(24, 'sanghrakshak', 'M00774', 'Rizwan Akhtar', 'Urja Vyapar Sangh', 'UVS', 9, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(25, 'sanghrakshak', 'M00880', 'Ashish Kumar', 'Rosayan Vyapar Sangh', 'RVS', 10, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(26, 'sanghrakshak', 'M00114', 'Vijai Kumar Srivastava', 'Paryavaran Seva Sangh', 'PSS', 11, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(27, 'sanghrakshak', 'M00284', 'Vinod Kumar Srivastava', 'Research & Development Seva Sangh', 'RDS', 12, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:12', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(28, 'sanghrakshak', 'M00942', 'Pankaj Kumar Yadav', 'Electrical Seva Sangh', 'ESS', 13, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(29, 'sanghrakshak', 'M00612', 'Shishir Kumar Srivastava', 'Mechanical Seva Sangh', 'MSS', 14, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(30, 'sanghrakshak', 'M00920', 'Jay Kumar Kushwaha', 'Civil Seva Sangh', 'CSS', 15, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:12', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(31, 'sanghrakshak', 'M01233', 'Ramachal Ramji Vishwakarma', 'Instrument Seva Sangh', 'ISS', 16, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:12', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(32, 'sanghrakshak', 'M00589', 'Karan Agrawal', 'Store Seva Sangh', 'SSS', 17, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(33, 'sanghrakshak', 'M01057', 'Arvind Kumar', 'Store Seva Sangh', 'SSS', 18, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:12', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(34, 'sanghrakshak', 'M00088', 'Tripurari  Bharti', 'Store Seva Sangh', 'SSS', 19, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(35, 'sanghrakshak', 'M00758', 'Lokesh Kumar Agrawal', 'Vittiya Seva Sangh', 'VSS', 20, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:12', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(36, 'sanghrakshak', 'M00154', 'Suresh Kumar Mishra', 'Pulp Sale Vyapar Sangh', 'PSVS', 21, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(37, 'sanghrakshak', 'M00738', 'Madan Mohan Yadav', 'Egg-Tray Vyapar Sangh', 'ETVS', 22, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:12', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(38, 'sanghrakshak', 'C00116', 'Vikram Makin', 'Amrit Arjan Seva Sangh', 'AASS', 23, 0, 'M00497', '2026-06-06 12:47:37', NULL, '2026-06-06 14:05:12', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(39, 'sanghrakshak', 'M00260', 'Sachin Kumar Srivastava', 'Secretarial & Compliance', 'S&C', 24, 0, 'M00497', '2026-06-11 16:14:19', NULL, NULL, 1, '2026-02-18', NULL, NULL, NULL, NULL),
(40, 'sanghrakshak', 'M00583', 'Suresh Kumar Tripathi', 'Moulded Product Vyapar Sangh', 'MPVS', 25, 0, 'M00497', '2026-06-11 16:14:19', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(41, 'sanghrakshak', 'M00497', 'Deepali Srivastava', 'Manav Vikas Sangh', 'MVS', 26, 0, 'M00497', '2026-06-11 16:14:19', NULL, NULL, 1, '2026-02-18', NULL, NULL, NULL, NULL),
(42, 'sanghrakshak', 'M01162', 'Surendra Pal Sharma', 'Manav Vikas Sangh', 'MVS', 27, 0, 'M00497', '2026-06-11 16:14:19', NULL, NULL, 1, '2026-02-18', NULL, NULL, NULL, NULL),
(43, 'sanghrakshak', 'M01276', 'Amrit Khare', 'Sambandh Vikas Sangh', 'SVS', 28, 0, 'M00497', '2026-06-11 16:14:19', NULL, NULL, 1, '2026-02-18', NULL, NULL, NULL, NULL),
(44, 'sanghrakshak', 'M01064', 'Amit Kumar Mishra', 'Yojana Seva Sangh', 'YSS', 29, 0, 'M00497', '2026-06-11 16:14:19', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(45, 'sanghrakshak', 'M01099', 'Mohammad Awaz', 'Yojana Seva Sangh', 'YSS', 30, 0, 'M00497', '2026-06-11 16:14:19', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(46, 'sanghrakshak', 'M00787', 'Anoop Kumar', 'Yojana Seva Sangh', 'YSS', 31, 0, 'M00497', '2026-06-11 16:14:19', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(47, 'sanghrakshak', 'M01125', 'Jagdeep Singh', 'Yojana Seva Sangh', 'YSS', 32, 0, 'M00497', '2026-06-11 16:14:19', NULL, NULL, 1, '2026-02-18', NULL, NULL, NULL, NULL),
(48, 'sanghrakshak', 'M01134', 'Ravindra Singh Chauhan', 'Yojana Seva Sangh', 'YSS', 33, 0, 'M00497', '2026-06-11 16:14:19', NULL, '2026-06-11 16:19:28', 1, '2026-02-18', NULL, NULL, NULL, NULL),
(49, 'sanghrakshak', 'M01241', 'Ram Dayal Yadav', 'Yojana Seva Sangh', 'YSS', 34, 0, 'M00497', '2026-06-11 16:14:19', NULL, NULL, 1, '2026-02-18', NULL, NULL, NULL, NULL),
(50, 'sanghrakshak', 'M01173', 'Nihal Kaushik', 'Compostable Vyapar Sangh', 'CVS', 35, 0, 'M00497', '2026-06-11 16:14:19', NULL, NULL, 1, '2026-02-18', NULL, NULL, NULL, NULL),
(51, 'sanghrakshak', 'M01181', 'Jatinder Kumar Sohal', 'Compostable Vyapar Sangh', 'CVS', 36, 0, 'M00497', '2026-06-11 16:14:19', NULL, NULL, 1, '2026-02-18', NULL, NULL, NULL, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `tbl_leaders`
--
ALTER TABLE `tbl_leaders`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `tbl_leaders`
--
ALTER TABLE `tbl_leaders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=79;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
