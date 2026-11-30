## Наблюдение

В TaskFlow запрос по строке «пр» может ответить позже запроса по «проект». Поздний ответ не обязательно относится к последнему вводу. Сохраняй ответ только пока его запрос соответствует текущей строке.

## Пример для React 19

```tsx
export const fetchTasks = createAsyncThunk(
  "tasks/fetch",
  async (query: string, { signal }) => {
    const response = await fetch(
      `/api/tasks?q=${encodeURIComponent(query)}`,
      { signal }
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }
);
```

Для TaskFlow вынеси запрос в отдельный Redux thunk и отмени его при очистке эффекта. У fetch передавай сигнал из thunk API. Редьюсер принимает результат только от текущего requestId.

```tsx
useEffect(() => {
  const request = dispatch(fetchTasks(query));
  return () => request.abort();
}, [dispatch, query]);
```

## Практика

Сымитируй задержку старого ответа, введи новую строку и проверь два случая. Старый ответ больше не заменяет результаты, а отмена предыдущего запроса не показывает ошибку пользователю.

Для проверки открой материал [Результат поиска перескакивает](/explore/lab/lab-stale-response).
