Tarissa Mutia Andini - 2306245756

Advance Git

1. Perhatikan apa yang terjadi pada file index.vue pada branch at/tutorial-6. Apa yang terjadi setelah git cherry-pick dilakukan? Apakah kita bisa melakukan cherry-pick tanpa harus melakukan commit?
Jawab:
Terkait hasil git cherry-pick: Setelah git cherry-pick dilakukan, file index.vue pada branch feat/tutorial-6 akan menerima salinan perubahan kode yang terkandung dalam commit sumber yang dipilih. Dalam kasus ini, konten file yang sebelumnya kosong pada branch target menjadi terisi kembali dengan kode dari commit yang di-cherry-pick. Perintah ini menyalin patch perubahan dari commit yang ditentukan dan menerapkannya sebagai commit baru di branch saat ini (Atlassian, t.t.).

Terkait cherry-pick tanpa commit: Ya, kita bisa melakukan cherry-pick tanpa harus membuat commit baru secara otomatis. Hal ini dapat dicapai dengan menambahkan flag --no-commit atau -n pada perintah git cherry-pick, menjadi git cherry-pick <commit-id> -n. Dengan opsi ini, perubahan yang dibawa oleh commit yang dipilih akan diterapkan ke working tree dan index (staging area), namun Git akan menghentikan prosesnya sebelum membuat commit baru (Git SCM, t.t.). Pengguna kemudian dapat meninjau perubahan, memodifikasinya jika perlu, dan membuat commit secara manual.

2. Apakah penyebab utama konflik tersebut?
Penyebab utama dari konflik saat melakukan perintah git merge tutorial6-for-merge ke branch feat/tutorial-6 adalah karena kedua branch tersebut telah melakukan modifikasi yang berbeda pada baris kode yang sama dalam file yang sama, yaitu tutorial-6/index.vue. Konflik merge (merge conflict) terjadi ketika Git mencoba menggabungkan (merge) riwayat perubahan dari dua branch tetapi menemukan bahwa commit di kedua branch memengaruhi bagian kode yang persis sama, sehingga Git tidak dapat memutuskan secara otomatis perubahan mana yang harus dipertahankan (Dicoding Blog, 2022).

Berdasarkan output git status dan tampilan editor, file tutorial-6/index.vue memiliki status both modified, yang secara eksplisit menunjukkan bahwa ada perubahan pada file tersebut di branch saat ini (HEAD/feat/tutorial-6) dan di branch yang digabungkan (tutorial6-for-merge/Incoming Change). Konflik terlihat jelas pada penanda konflik di dalam file:

<<<<<<< HEAD (perubahan dari branch feat/tutorial-6 yang sedang aktif)

======= (pemisah)

>>>>>>> tutorial6-for-merge (perubahan yang masuk dari branch tutorial6-for-merge)

Hal ini menegaskan bahwa setiap branch memiliki konten yang berbeda pada baris kode yang sama, memaksa Git untuk menghentikan proses merge dan meminta pengguna untuk melakukan resolusi konflik secara manual (Faris Faikar, 2024).

3. Jelaskan perbedaan dari "rebase --continue", "rebase --skip", dan "rebase --abort"!
Jawab:
Ketiga perintah ini digunakan untuk mengelola proses git rebase ketika terjadi interupsi, terutama karena konflik (conflict) yang harus diselesaikan secara manual. Perintah git rebase --continue digunakan untuk melanjutkan proses rebase setelah pengguna berhasil menyelesaikan semua konflik pada commit saat itu dan telah menandai file yang berkonflik sebagai terselesaikan menggunakan git add (Ryota Kurt, 2023). Sementara itu, git rebase --skip memberikan instruksi kepada Git untuk melewatkan atau menghilangkan commit yang sedang menyebabkan konflik atau commit yang sedang diproses saat ini dari urutan rebase. Opsi ini harus digunakan dengan hati-hati karena commit tersebut akan hilang dari riwayat baru branch (Javapixa, 2025). Terakhir, git rebase --abort berfungsi sebagai "tombol darurat" yang digunakan untuk membatalkan seluruh proses rebase yang sedang berjalan dan mengembalikan branch ke kondisi tepat sebelum perintah git rebase dimulai (Dicoding Blog, 2022).

4. Apa perbedaan Git Merge dengan Git Rebase? Buatlah/carilah ilustrasi yang dapat menggambarkan perbedaannya! Anda bisa menggunakan commit history (git log --oneline) Anda setelah melakukan rebase.
Jawab:
Perbedaan utama antara git merge dan git rebase terletak pada bagaimana masing-masing perintah mengintegrasikan perubahan dan dampaknya terhadap riwayat (history) commit. Git merge menggabungkan dua branch dengan cara membuat commit baru, yang dikenal sebagai merge commit, yang memiliki dua parent commit. Merge menjaga riwayat asli (termasuk percabangan) dan riwayat commit dari kedua branch tetap utuh, tetapi seringkali menghasilkan riwayat proyek yang terlihat bercabang-cabang dan kurang linier (UTI-TTIS, 2025). Sebaliknya, git rebase mengintegrasikan perubahan dengan menulis ulang riwayat commit. Rebase mengambil semua commit unik dari branch yang dikerjakan dan "menempelkannya" di atas commit terbaru dari branch target, sehingga menghasilkan riwayat commit yang linier dan bersih tanpa adanya merge commit tambahan
![Alt text](readme_assets/mergevsrebase.png)

5. Mengapa hal itu (langkah no 4) bisa terjadi? Mengapa git stash menjadi solusinya? Bagaimana jika kita tidak melakukan git stash pop?
Jawab:
Gagalnya perintah git checkout feat/tutorial-6 pada langkah 4 disebabkan oleh adanya perubahan lokal yang belum di-commit pada branch saat itu (tutorial6-stash-1) yang akan ditimpa (overwritten) oleh checkout (force checkout). Git dirancang untuk mencegah potensi kehilangan data, sehingga sistem menolak perpindahan branch ketika ada perubahan yang dimodifikasi (modified) atau berada di staging area yang akan terpengaruh atau hilang di branch tujuan (Graphite, t.t.). Git akan mengeluarkan pesan kesalahan, seperti yang terlihat pada output, dan membatalkan proses checkout.

Solusi menggunakan git stash memungkinkan pengguna untuk menyimpan perubahan lokal yang belum selesai secara sementara ke dalam tumpukan stash, yang secara efektif membersihkan working directory tanpa perlu membuat commit baru (Hendrik Lammers, 2021). Dengan working directory yang bersih, Git mengizinkan perpindahan branch (checkout) tanpa risiko menimpa data yang belum disimpan. Setelah berhasil pindah ke branch feat/tutorial-6, perubahan yang disimpan di stash dapat diambil kembali dengan menjalankan git stash pop atau git stash apply.

Jika pengguna tidak melakukan git stash pop setelah perpindahan branch, perubahan yang disimpan oleh git stash sebelumnya tidak akan diaplikasikan kembali ke working directory pada branch feat/tutorial-6. Perubahan tersebut akan tetap tersimpan di dalam daftar stash (yang dapat dilihat dengan git stash list) dan working directory akan tetap bersih (BanditHijo.dev, 2023). Perubahan yang telah disimpan tersebut hanya akan dikembalikan ke branch aktif jika perintah git stash pop (mengambil dan menghapus dari stash list) atau git stash apply (mengambil tanpa menghapus dari stash list) dijalankan (Techno's Studio forum, 2024).

6. Sebutkan dan jelaskan tiga tipe dari Git Reset!
Jawab:
Perintah git reset memiliki tiga opsi utama untuk mengatur ulang (reset) keadaan repositori ke commit target. Tipe pertama, git reset --soft <target>, adalah yang paling tidak merusak (non-destructive) karena hanya memindahkan penunjuk HEAD ke commit target, sementara mempertahankan semua perubahan (dari commit yang dibatalkan) di staging area dan working directory. Ini berguna ketika ingin menggabungkan beberapa commit menjadi satu commit (squash) atau membatalkan commit tetapi tetap ingin segera melakukan commit ulang. Tipe kedua, git reset --mixed <target>, yang merupakan mode bawaan (default), memindahkan HEAD ke commit target dan mengatur ulang staging area agar sesuai dengan commit target, namun tetap mempertahankan perubahan di working directory (GeeksforGeeks, 2024). Tipe ini sering digunakan untuk membatalkan commit dan un-stage file, memungkinkan pengguna untuk meninjau ulang perubahan sebelum di-stage dan di-commit kembali. Tipe terakhir, git reset --hard <target>, adalah yang paling merusak. Perintah ini tidak hanya memindahkan HEAD dan mengatur ulang staging area, tetapi juga secara permanen membuang semua perubahan di working directory yang dibuat setelah commit target. Perintah ini mengembalikan repositori ke status bersih dan sama persis dengan commit target, dan harus digunakan dengan hati-hati karena dapat menyebabkan kehilangan data yang tidak dapat dipulihkan melalui Git (Enigma Camp, 2024).

7. Apa itu git revert? Apa perbedaannya dengan git reset?
Jawab:
Perintah git revert digunakan untuk membatalkan perubahan yang dibuat dalam commit tertentu dengan cara menciptakan commit baru yang isinya merupakan kebalikan dari perubahan pada commit yang dituju. Dengan kata lain, git revert tidak menghapus commit asli, melainkan menambahkan commit korektif baru ke riwayat (history), sehingga riwayat commit tetap utuh dan transparan (Codepolitan, 2023). Pendekatan ini menjadikan git revert sebagai pilihan yang lebih aman dan disarankan untuk membatalkan perubahan pada branch yang sudah dibagikan (shared) ke repositori jarak jauh (remote), karena tidak menulis ulang riwayat dan tidak membingungkan kolaborator lain.

Perbedaan mendasar antara git revert dan git reset terletak pada bagaimana mereka memengaruhi riwayat commit. Sementara git revert menciptakan commit baru untuk membatalkan perubahan dan mempertahankan riwayat, perintah git reset bertujuan untuk mengatur ulang penunjuk HEAD (dan opsional staging area serta working directory) ke commit tertentu, yang secara efektif menghapus riwayat commit setelahnya (Enigma Camp, 2024). Karena git reset memodifikasi riwayat, perintah ini lebih sering digunakan pada branch lokal (private) yang belum didorong (pushed) ke remote, sedangkan git revert adalah mekanisme yang aman untuk membatalkan perubahan pada branch yang bersifat publik (shared).

8. Buatlah grafik yang menggambarkan alur commit pada bagian Git Flow and Branching ini serta jelaskan! Grafik dapat berupa tulis tangan maupun menggunakan software.
Jawab:
![Alt text](readme_assets/nolap.png)
Model branching Git Flow menggunakan tiga jenis utama cabang: cabang Main/Master yang menyimpan kode siap produksi, cabang Develop sebagai tempat integrasi dan pengujian fitur-fitur baru, dan cabang Feature yang dibuat dari Develop untuk pekerjaan terpisah tanpa mengganggu alur utama. Penggabungan dilakukan secara bertahap: feature → develop → main, untuk memastikan stabilitas kode produksi dan fleksibilitas dalam pengembangan.

9. Kalian diminta untuk membuat skenario kerja repositori Front End tim dalam proyek tugas kelompok APAP yang menggunakan Git Flow dan Branching Strategy.
Jawab:
Skenario kerja tim Front End dalam proyek APAP akan mengadopsi model Git Flow untuk memastikan manajemen rilis yang terstruktur dan mendukung pengembangan fitur secara paralel, yang sangat cocok untuk proyek dengan siklus rilis terjadwal. Inti dari strategi ini melibatkan dua branch utama yang berumur panjang: main (untuk kode yang siap produksi/rilis) dan develop (sebagai branch integrasi utama untuk pengembangan fitur).

Setiap anggota tim akan memulai pengembangan fitur atau tugas baru dengan membuat feature branch yang dicabangkan dari develop (misalnya, feature/login-page atau feature/component-navbar). Setelah fitur selesai dikerjakan secara lokal, developer akan melakukan push perubahannya dan membuat Pull Request (PR) untuk menggabungkannya kembali ke branch develop. PR ini harus melalui tahap code review oleh rekan tim Front End lainnya untuk memastikan kualitas kode, kepatuhan pada standar, dan mencegah regresi, sebelum di-merge. Ketika tim memutuskan untuk melakukan rilis, branch release akan dibuat dari develop (misalnya, release/1.0.0). Branch ini hanya digunakan untuk perbaikan bug akhir (bug fixing) dan persiapan rilis. Setelah semua bug di branch release diselesaikan dan dirasa stabil, branch tersebut akan di-merge ke main (dan ditandai dengan tag versi) serta di-merge kembali ke develop untuk memastikan develop memiliki semua perbaikan yang sama (Atlassian, t.t.; Faishal, 2025). Jika terjadi bug kritis pada branch main (kode production), branch hotfix akan dicabangkan langsung dari main, dan setelah perbaikan selesai, ia akan di-merge kembali ke main dan develop.


Referensi:
Atlassian. (t.t.). Git cherry pick. Diperoleh dari https://www.atlassian.com/git/tutorials/cherry-pick

Developer Awam. (2024). Penggunaan 'git cherry-pick' dan 'git revert' pada GitHub. Diperoleh dari https://www.developerawam.com/artikel/detail/penggunaan-git-cherry-pick-dan-git-revert-pada-github

Git SCM. (t.t.). Git - git-cherry-pick Documentation. Diperoleh dari https://git-scm.com/docs/git-cherry-pick/2.0.5

Dicoding Blog. (2022, Agustus 24). Berdamai dengan merge-conflict. Diperoleh dari https://www.dicoding.com/blog/berdamai-dengan-merge-conflict/

Faris Faikar. (2024, April 5). Resolving merge conflicts in VSCode. Diperoleh dari https://farisfaikar.com/blog/merge-conflicts

UTI-TTIS. (2025, Juli 25). Memahami merge dan rebase di Git: Panduan lengkap. Diperoleh dari https://csirt.teknokrat.ac.id/memahami-merge-dan-rebase-di-git-panduan-lengkap/

BanditHijo.dev. (2023, September 17). Menyimpan unfinished modification dengan Git Stash. Diperoleh dari https://bandithijo.dev/blog/menyimpan-unfinished-modification-dengan-git-stash

Graphite. (t.t.). Git force checkout. Diperoleh dari https://graphite.dev/guides/git-force-checkout

Hendrik Lammers. (2021, September 4). Manage uncommitted changes with Git Stash. Diperoleh dari https://www.hendriklammers.com/articles/git-stash

Techno's Studio forum. (2024, Mei 9). Git stash. Diperoleh dari https://forum.technosstudio.com/d/992-git-stash

Enigma Camp. (2024, Februari 7). Mengenali perbedaan antara Git reset dan Git revert. Diperoleh dari https://enigmacamp.com/blog/mengenali-perbedaan-antara-git-reset-dan-git-revert

GeeksforGeeks. (2024, Juni 12). What’s the difference between git reset --mixed, --soft, and --hard? Diperoleh dari https://www.geeksfor Geeks.org/git/whats-the-difference-between-git-reset-mixed-soft-and-hard/

Diperoleh dari https://www.codepolitan.com/blog/mengenal-perbedaan-git-revert-git-reset-dan-git-checkout/

Enigma Camp. (2024, Februari 7). Mengenali perbedaan antara Git reset dan Git revert. Diperoleh dari https://enigmacamp.com/blog/mengenali-perbedaan-antara-git-reset-dan-git-revert

Driessen, V. (2010). A successful Git branching model. Retrieved from https://nvie.com/posts/a-successful-git-branching-model/

Atlassian. (t.t.). Gitflow workflow. Diperoleh dari https://www.atlassian.com/git/tutorials/comparing-workflows/gitflow-workflow

Faishal. (2025, Juni 6). Menata Git workflow pada tim Dev: Antara Git flow, Trunk-Based, dan flow lainnya. Medium. Diperoleh dari https://medium.com/@faishaldev/menata-git-workflow-padatim-dev-antara-git-flow-trunk-based-dan-flow-lainnya-485bdb552c4c