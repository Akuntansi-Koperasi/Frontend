// Kamus galat API kanonis (Inggris -> Bahasa Indonesia)
// prettier-ignore
export const idCommonErrors = {
  apiMessages: {
    // Rate Limiting & Infrastruktur
    "Too many requests, please try again later": "Terlalu banyak permintaan. Mohon tunggu beberapa saat sebelum mencoba lagi.",
    "An unexpected error occurred": "Terjadi kendala internal pada server. Silakan coba beberapa saat lagi.",
    "Network Error": "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.",
    "Request Timeout": "Waktu permintaan habis. Silakan coba lagi.",

    // Validasi & Permintaan
    "Validation failed": "Data yang dimasukkan belum sesuai. Silakan periksa kembali.",
    "Invalid request body": "Format data yang dikirimkan tidak valid.",

    // Autentikasi & Tenant
    "Invalid email or password": "Email atau kata sandi salah.",
    "Missing authorization header": "Sesi autentikasi tidak ditemukan. Silakan masuk kembali.",
    "Invalid authorization header": "Format sesi autentikasi tidak valid. Silakan masuk kembali.",
    "Invalid or expired authentication token": "Sesi Anda tidak valid atau telah berakhir. Silakan masuk kembali.",
    "Invalid refresh token": "Token pembaruan sesi tidak valid. Silakan masuk kembali.",
    "Refresh token has been revoked": "Sesi Anda telah dicabut. Silakan masuk kembali.",
    "Refresh token has expired": "Sesi Anda telah kedaluwarsa. Silakan masuk kembali.",
    "Authentication required": "Anda harus masuk terlebih dahulu.",
    "X-Cooperative-Id header is required": "Koperasi aktif belum dipilih.",
    "X-Koperasi-Id header is required": "Koperasi aktif belum dipilih.",
    "User is not registered as a member of this cooperative": "Anda tidak terdaftar sebagai anggota aktif pada koperasi ini.",
    "Invalid Google token": "Token Google tidak valid.",
    "Google token audience mismatch": "Konfigurasi aplikasi Google tidak sesuai.",
    "Incomplete Google token payload": "Data akun Google tidak lengkap.",
    "Account is not registered": "Akun Anda belum terdaftar pada sistem.",

    // Otorisasi (Forbidden)
    "Insufficient permissions": "Anda tidak memiliki izin untuk melakukan tindakan ini.",
    "Cannot delete your own membership": "Tidak dapat menghapus keanggotaan Anda sendiri.",
    "Cannot delete the role currently assigned to you": "Tidak dapat menghapus peran yang sedang Anda gunakan.",

    // Resource Not Found
    "Member not found": "Data anggota tidak ditemukan.",
    "Role not found": "Data peran tidak ditemukan.",
    "COA account not found": "Data akun COA tidak ditemukan.",
    "Position not found": "Data jabatan tidak ditemukan.",
    "Officer not found": "Data pengurus tidak ditemukan.",
    "Savings product not found": "Data produk simpanan tidak ditemukan.",
    "Savings account not found": "Data rekening simpanan tidak ditemukan.",
    "Loan product not found": "Data produk pinjaman tidak ditemukan.",
    "User not found": "Data pengguna tidak ditemukan.",

    // Field Validation: Auth
    "Email is required": "Email wajib diisi.",
    "Invalid email format": "Format email tidak valid.",
    "Password is required": "Kata sandi wajib diisi.",
    "Google ID token is required": "Token Google wajib disertakan.",
    "Refresh token is required": "Token pembaruan sesi wajib disertakan.",

    // Field Validation: Roles & Permissions
    "Role name is required": "Nama peran wajib diisi.",
    "Role name is already registered": "Nama peran sudah terdaftar.",
    "Permissions list is required": "Daftar hak akses wajib diisi.",
    "Permission class is required": "Kelas hak akses wajib diisi.",
    "Permission level is required": "Level hak akses wajib diisi.",
    "Invalid permission level": "Level hak akses tidak valid.",
    "Invalid permission class or level": "Kelas atau level hak akses tidak valid.",

    // Field Validation: Members
    "Name is required": "Nama wajib diisi.",
    "Phone number is required": "Nomor telepon wajib diisi.",
    "Gender is required": "Jenis kelamin wajib dipilih.",
    "Invalid gender value": "Nilai jenis kelamin tidak valid.",
    "Joined date is required": "Tanggal masuk wajib diisi.",
    "Invalid joined date format": "Format tanggal masuk tidak valid.",
    "Invalid exited date format": "Format tanggal keluar tidak valid.",
    "Status is required": "Status wajib dipilih.",
    "Invalid status value": "Nilai status tidak valid.",
    "Identity number is already registered": "Nomor KTP sudah terdaftar.",
    "Email is already registered": "Email sudah terdaftar.",
    "Email cannot be changed because this member already has a user account": "Email tidak dapat diubah karena anggota ini sudah memiliki akun pengguna.",
    "Member already has an active user account": "Anggota sudah memiliki akun pengguna aktif.",
    "Role is required": "Peran wajib dipilih.",
    "Referenced role does not exist": "Peran yang dipilih tidak ditemukan.",

    // Field Validation: Users
    "Member is required": "Anggota wajib dipilih.",
    "Referenced member does not exist": "Anggota yang dipilih tidak ditemukan.",
    "Member is already registered as a user": "Anggota sudah terdaftar sebagai pengguna.",
    "Member does not have a user account": "Anggota belum memiliki akun pengguna.",

    // Field Validation: Positions
    "Position name is required": "Nama jabatan wajib diisi.",
    "Position name is already registered": "Nama jabatan sudah terdaftar.",
    "Position type is required": "Kategori jabatan wajib dipilih.",
    "Invalid position type": "Kategori jabatan tidak valid.",

    // Field Validation: Officers
    "Position is required": "Jabatan wajib dipilih.",
    "Referenced position does not exist": "Jabatan yang dipilih tidak ditemukan.",
    "Start year is required": "Tahun mulai menjabat wajib diisi.",
    "Invalid start year": "Tahun mulai menjabat tidak valid.",
    "Invalid end year": "Tahun selesai menjabat tidak valid.",
    "End year cannot be earlier than start year": "Tahun selesai tidak boleh lebih awal dari tahun mulai.",
    "Position already has an active officer and cannot have more than one": "Jabatan ini sudah memiliki pengurus aktif dan tidak boleh lebih dari satu.",
    "Member already holds this active position": "Anggota sudah menjabat pada posisi aktif ini.",
    "Officer management term is already completed": "Masa jabatan pengurus sudah berakhir.",

    // Field Validation: Savings Products
    "Savings product name is required": "Nama produk simpanan wajib diisi.",
    "Savings product name is already registered": "Nama produk simpanan sudah terdaftar.",
    "Savings product type is required": "Jenis produk simpanan wajib dipilih.",
    "Invalid savings product type": "Jenis produk simpanan tidak valid.",
    "Interest rate must be between 0 and 100": "Bunga harus bernilai antara 0 hingga 100.",
    "Amount must be greater than or equal to 0": "Nominal harus lebih besar atau sama dengan 0.",

    // Field Validation: Savings Accounts
    "Savings product is required": "Produk simpanan wajib dipilih.",
    "Referenced savings product does not exist": "Produk simpanan yang dipilih tidak ditemukan.",
    "Member already has a savings account for this product": "Anggota sudah memiliki rekening simpanan untuk produk ini.",
    "Default amount must be greater than or equal to 0": "Nominal default harus lebih besar atau sama dengan 0.",
    "Annual interest rate must be between 0 and 100": "Bunga per tahun harus bernilai antara 0 hingga 100.",
    "Savings account number is already registered": "Nomor rekening simpanan sudah terdaftar.",

    // Field Validation: Loan Products
    "Loan product name is required": "Nama produk pinjaman wajib diisi.",
    "Loan product name is already registered": "Nama produk pinjaman sudah terdaftar.",
    "Loan product type is required": "Jenis produk pinjaman wajib dipilih.",
    "Invalid loan product type": "Jenis produk pinjaman tidak valid.",
    "Loan period is required": "Periode pinjaman wajib dipilih.",
    "Invalid loan period": "Periode pinjaman tidak valid.",

    // Field Validation: Chart of Accounts
    "COA category is required": "Kategori COA wajib dipilih.",
    "Referenced COA category does not exist": "Kategori COA yang dipilih tidak ditemukan.",
    "COA name is required": "Nama akun COA wajib diisi.",
    "COA name is already registered": "Nama akun COA sudah terdaftar.",
    "COA code is required": "Kode akun COA wajib diisi.",
    "COA code is already registered": "Kode akun COA sudah terdaftar.",
    "COA cannot be deleted because it has related records": "Akun COA tidak dapat dihapus karena masih memiliki data terkait.",

    // Generic PostgreSQL Constraint Messages
    "A record with this value already exists": "Data dengan nilai tersebut sudah terdaftar.",
    "Referenced resource does not exist": "Data referensi yang dipilih tidak ditemukan.",
    "Invalid field value": "Nilai kolom tidak valid.",
    "Referenced cooperative does not exist": "Koperasi tidak ditemukan.",
    "Referenced user does not exist": "Pengguna tidak ditemukan.",
    "Referenced loan product does not exist": "Produk pinjaman tidak ditemukan.",
    "Referenced COA does not exist": "Akun COA tidak ditemukan.",
    "Referenced debit COA does not exist": "Akun COA debit tidak ditemukan.",
    "Referenced credit COA does not exist": "Akun COA kredit tidak ditemukan.",
    "Invalid type value": "Nilai jenis tidak valid.",
    "Invalid position value": "Nilai posisi tidak valid.",
    "Loan account number is already registered": "Nomor rekening pinjaman sudah terdaftar.",
    "Cooperative name is already registered": "Nama koperasi sudah terdaftar.",
    "Cooperative registration number is already registered": "Nomor registrasi koperasi sudah terdaftar.",
    "Legal decree number is already registered": "Nomor SK sudah terdaftar.",
    "Tax ID is already registered": "NPWP sudah terdaftar.",
  } as Record<string, string>,

  errorCodes: {
    VAL_001: "Data yang dimasukkan belum sesuai. Silakan periksa kembali.",
    VAL_002: "Data bertentangan dengan aturan sistem. Silakan periksa kembali.",
    UNAUTHORIZED: "Sesi Anda tidak valid atau telah berakhir. Silakan masuk kembali.",
    INVALID_CREDENTIALS: "Email atau kata sandi salah.",
    INVALID_TOKEN: "Token autentikasi tidak valid atau telah kedaluwarsa.",
    COOPERATIVE_HEADER_MISSING: "Koperasi aktif belum dipilih.",
    COOPERATIVE_ACCESS_DENIED: "Anda tidak terdaftar sebagai anggota aktif pada koperasi ini.",
    FORBIDDEN: "Anda tidak memiliki izin untuk melakukan tindakan ini.",
    NOT_FOUND: "Data yang diminta tidak ditemukan.",
    RATE_LIMIT_EXCEEDED: "Terlalu banyak permintaan. Mohon tunggu beberapa saat sebelum mencoba lagi.",
    INTERNAL_ERROR: "Terjadi kendala internal pada server. Silakan coba beberapa saat lagi.",
    NETWORK_ERROR: "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.",
    TIMEOUT: "Waktu permintaan habis. Silakan coba lagi.",
  } as Record<string, string>,

  httpStatus: {
    400: "Permintaan tidak dapat diproses. Silakan periksa data yang dimasukkan.",
    401: "Email atau kata sandi tidak sesuai, atau sesi telah berakhir.",
    403: "Anda tidak memiliki izin untuk mengakses fitur ini.",
    404: "Halaman atau data yang dicari tidak ditemukan.",
    409: "Terjadi konflik data pada sistem.",
    410: "Data atau tautan ini sudah tidak berlaku lagi.",
    422: "Data yang dimasukkan belum sesuai. Silakan periksa kembali.",
    429: "Terlalu banyak permintaan. Mohon tunggu beberapa saat sebelum mencoba lagi.",
    500: "Terjadi kendala pada server. Silakan coba beberapa saat lagi.",
    502: "Layanan server backend sedang tidak dapat dihubungi.",
    503: "Layanan sementara tidak tersedia. Silakan coba lagi nanti.",
    504: "Waktu permintaan habis saat menghubungi server backend.",
  } as Record<number, string>,

  defaultMessage: "Terjadi kendala pada sistem. Silakan coba beberapa saat lagi.",
};
