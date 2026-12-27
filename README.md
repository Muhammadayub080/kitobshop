# KitobShop

Kitob do'koni uchun kichik Express API: savat hisobi (`src/service.js`) va GitHub Actions CI.

- Repo: https://github.com/Muhammadayub080/kitobshop
- Workflow: [`.github/workflows/ci.yml`](.github/workflows/ci.yml)

```bash
npm ci
npm test
npm start   # http://localhost:3000
```

## Qizil lentani Copilot bilan tuzatish

### 1. Testni buzish

`src/service.js`, `calculateTotal` funksiyasida hisob o'zgartirildi:

```diff
-    total += book.price * item.qty;
+    total += book.price;
```

Push qilindi, natijada lenta qizil bo'ldi.

### 2. Jurnal tahlili

Qizil run: https://github.com/Muhammadayub080/kitobshop/actions/runs/52094794634

| Test | Fayl va qator | Kutildi | Keldi |
|------|---------------|---------|-------|
| `savat hisobi: narx * soni` | `test/service.test.js:10` | `128000` | `83000` |
| `3 tadan ko'p kitobga 10% chegirma` | `test/service.test.js:15` | `187200` | `46800` |
| `noma'lum kitob xato beradi` | `test/service.test.js:18` | ✅ o'tdi | |

Xulosa:
- `83000 = 45000 + 38000`, ya'ni kitob soni (`qty`) hisobga olinmagan. To'g'ri javob `45000*2 + 38000 = 128000`.
- `46800 = 52000 * 0.9`, ya'ni 4 ta kitob o'rniga 1 tasining narxi olingan. Chegirma (10%) to'g'ri ishlayapti, xato undan oldinroqda, `calculateTotal` ichida.
- 3-test o'tdi, demak kitobni qidirish (`findBook`) buzilmagan.
- Testlar to'g'ri, xato kodda: `src/service.js`, 18-qator.

### 3. Copilot'ga so'rov

```text
GitHub Actions'da npm test qizil. Jurnal:
- test/service.test.js:10 "savat hisobi: narx * soni" — expected: 128000, actual: 83000
- test/service.test.js:15 "3 tadan ko'p kitobga 10% chegirma" — expected: 187200, actual: 46800
Testdagi savat: {bookId:1, qty:2} (narx 45000) va {bookId:2, qty:1} (narx 38000).
src/service.js dagi calculateTotal funksiyasini (13–21 qatorlar) tekshir: actual qiymat
narxlarning oddiy yig'indisiga teng chiqyapti. Sababini ayt va src/service.js uchun minimal
tuzatishni diff ko'rinishida taklif qil. Testni o'zgartirma.
```

### 4. Taklifni tekshirish

Copilot javobi:

> _(Copilot Chat'dagi javobni shu yerga qo'ying)_

Qaror: **qabul qilindi**, agar taklif `src/service.js:18` qatoriga `* item.qty`ni qaytarsa.
Sababi jurnal tahliliga mos keladi: ikkala `keldi` qiymati soni hisobga olinmagan narxlar
yig'indisiga teng, chegirma esa to'g'ri ishlaydi.

Quyidagi takliflar **rad etiladi**:
- testdagi kutilgan qiymatni (`128000`, `187200`) o'zgartirish: test to'g'ri, xatoni yashirib qo'yadi;
- `calculateFinal` yoki chegirma mantig'ini o'zgartirish: jurnalga ko'ra chegirma to'g'ri ishlayapti;
- testni `skip` qilish yoki o'chirish.

Kiritilgan tuzatish:

```diff
-    total += book.price;
+    total += book.price * item.qty;
```

### 5. Natija: qizil → yashil

| Run | Havola | Natija |
|-----|--------|--------|
| Qizil (test buzilgan) | https://github.com/Muhammadayub080/kitobshop/actions/runs/52094794634 | ❌ 2 ta test yiqildi |
| Yashil (tuzatilgan) | https://github.com/Muhammadayub080/kitobshop/actions/runs/52094928746 | ✅ 3 ta test o'tdi |
