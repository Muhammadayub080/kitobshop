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

So'rov GitHub Copilot CLI (`copilot -p`) orqali yuborildi. Copilot javobi:

> Sabab: `calculateTotal` har bir satrda kitob narxini bir marta qo'shadi, `qty`-ni hisobga
> olmaydi. Shu sabab `{bookId:1, qty:2}` uchun 45 000 o'rniga 90 000 qo'shilishi kerak.
> Ko'rsatilgan savatning to'g'ri jami — **128 000** [...]
>
> ```diff
>  function calculateTotal(items) {
>    let total = 0;
> +  let quantity = 0;
>    for (const item of items) {
>      const book = findBook(item.bookId);
>      if (!book) throw new Error(`Kitob topilmadi: ${item.bookId}`);
> -    total += book.price;
> +    total += book.price * item.qty;
> +    quantity += item.qty;
>    }
> -  return total;
> +  return quantity > 3 ? total * 0.9 : total;
>  }
> ```
>
> Eslatma: ko'rsatilgan savat uchun **187 200** kutilmasi mos kelmaydi [...]

Qaror: **qisman qabul qilindi**.

✅ **Qabul qilindi:** `total += book.price * item.qty;` qatori. Sabab jurnal tahliliga to'liq
mos keladi: ikkala `keldi` qiymati (`83000`, `46800`) soni hisobga olinmagan narxlar yig'indisi.

❌ **Rad etildi:** `quantity` hisoblagichi va `return quantity > 3 ? total * 0.9 : total`.
- Chegirma `calculateFinal` funksiyasida allaqachon bor. Uni `calculateTotal`ga ham qo'shsak,
  4 ta kitobga chegirma ikki marta tushadi: `208000 * 0.9 * 0.9 = 168480`, test esa `187200`ni kutadi.
  Bu 2-testni yana qizil qilib qo'yadi.
- `calculateTotal` chegirmasiz jami summani qaytarishi kerak (1-testning nomi "narx * soni").
- Copilot'ning "187 200 kutilmasi mos kelmaydi" degan eslatmasi ham noto'g'ri. U 2-testni 1-test
  savati bilan adashtirgan. 2-testda boshqa savat bor: `{bookId:3, qty:4}`, ya'ni
  `52000 * 4 = 208000`, chegirmadan keyin `187200`. Kutilgan qiymat to'g'ri.

Kiritilgan tuzatish (faqat qabul qilingan qism):

```diff
-    total += book.price;
+    total += book.price * item.qty;
```

### 5. Natija: qizil → yashil

| Run | Havola | Natija |
|-----|--------|--------|
| Qizil (test buzilgan) | https://github.com/Muhammadayub080/kitobshop/actions/runs/52094794634 | ❌ 2 ta test yiqildi |
| Yashil (tuzatilgan) | https://github.com/Muhammadayub080/kitobshop/actions/runs/52094928746 | ✅ 3 ta test o'tdi |
