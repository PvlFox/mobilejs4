import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Category = 'Продукты' | 'Бытовое' | 'Техника';

interface Item {
  id: string;
  title: string;
  quantity: string;
  bought: boolean;
  category: Category;
}

const STORAGE_KEY = '@shopping_list';

export default function App() {
  const [category, setCategory] = useState<Category>('Продукты');
  const [title, setTitle] = useState('');
  const [quantity, setQuantity] = useState('');
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    saveData();
  }, [items]);

  const loadData = async () => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json != null) {
        setItems(JSON.parse(json));
      }
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось загрузить данные');
    }
  };

  const saveData = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось сохранить данные');
    }
  };

  const addItem = () => {
    if (!title.trim()) {
      Alert.alert('Ошибка', 'Введите название товара');
      return;
    }

    const parsedQuantity = parseInt(quantity, 10);
    if (isNaN(parsedQuantity) || parsedQuantity <= 0) {
      Alert.alert('Ошибка', 'Введите корректное количество (только положительные числа)');
      return;
    }

    const newItem: Item = {
      id: Date.now().toString(),
      title: title.trim(),
      quantity: parsedQuantity.toString(),
      bought: false,
      category,
    };

    setItems(prev => [...prev, newItem]);
    setTitle('');
    setQuantity('');
  };

  const toggleBought = (id: string) => {
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, bought: !item.bought } : item
      )
    );
  };

  const deleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const clearCategory = () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Вы действительно хотите очистить список для категории "${category}"?`);
      if (confirmed) {
        setItems(prev => prev.filter(item => item.category !== category));
      }
    } else {
      Alert.alert(
        'Очистить список',
        `Вы действительно хотите очистить список для категории "${category}"?`,
        [
          { text: 'Отмена', style: 'cancel' },
          {
            text: 'Очистить',
            style: 'destructive',
            onPress: () => {
              setItems(prev => prev.filter(item => item.category !== category));
            },
          },
        ]
      );
    }
  };

  const filteredItems = items.filter(item => item.category === category);

  const categories: Category[] = ['Продукты', 'Бытовое', 'Техника'];

  const parsedQuantity = parseInt(quantity, 10);
  const isAddDisabled = !title.trim() || isNaN(parsedQuantity) || parsedQuantity <= 0;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Список покупок</Text>

      <View style={styles.categories}>
        {categories.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.categoryButton,
              category === cat && styles.categoryButtonActive,
            ]}
            onPress={() => setCategory(cat)}
          >
            <Text
              style={[
                styles.categoryText,
                category === cat && styles.categoryTextActive,
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Название товара"
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={addItem}
          returnKeyType="done"
        />
        <TextInput
          style={[styles.input, { width: 80 }]}
          placeholder="Кол-во"
          value={quantity}
          onChangeText={(text) => {
            const numericText = text.replace(/[^0-9]/g, '');
            const cleaned = numericText.replace(/^0+/, '');
            setQuantity(cleaned);
          }}
          keyboardType="numeric"
          returnKeyType="done"
          onSubmitEditing={addItem}
        />
        <TouchableOpacity
          style={[styles.addButton, isAddDisabled && styles.addButtonDisabled]}
          onPress={addItem}
          disabled={isAddDisabled}
        >
          <Text style={styles.addButtonText}>Добавить</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        style={{ flex: 1, width: '100%', marginTop: 10 }}
        data={filteredItems}
        keyExtractor={item => item.id}
        ListEmptyComponent={<Text style={styles.emptyText}>Список пуст</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.item, item.bought && styles.itemBought]}
            onPress={() => toggleBought(item.id)}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Text style={[styles.itemText, item.bought && styles.itemTextBought]}>
                {item.title} — {item.quantity}
              </Text>
            </View>
            <TouchableOpacity onPress={() => deleteItem(item.id)} style={styles.deleteButton}>
              <Text style={{ fontSize: 18 }}>🗑️</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      {category && (
        <TouchableOpacity style={styles.clearButton} onPress={clearCategory}>
          <Text style={styles.clearButtonText}>Очистить список "{category}"</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 40,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
  },
  categories: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 5,
    borderRadius: 20,
    backgroundColor: '#eee',
  },
  categoryButtonActive: {
    backgroundColor: '#4CAF50',
  },
  categoryText: {
    fontSize: 16,
    color: '#333',
  },
  categoryTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    marginRight: 8,
    flex: 1,
    backgroundColor: '#fafafa',
  },
  addButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  addButtonDisabled: {
    backgroundColor: '#aaa',
  },
  addButtonText: {
    color: 'white',
    fontWeight: '700',
  },
  item: {
    flexDirection: 'row',
    backgroundColor: '#f7f7f7',
    padding: 14,
    borderRadius: 8,
    marginVertical: 4,
    alignItems: 'center',
  },
  itemBought: {
    backgroundColor: '#d3f9d8',
  },
  itemText: {
    fontSize: 18,
    color: '#333',
  },
  itemTextBought: {
    textDecorationLine: 'line-through',
    color: '#777',
  },
  deleteButton: {
    marginLeft: 12,
  },
  clearButton: {
    marginTop: 12,
    marginBottom: 60,
    backgroundColor: '#ff4d4d',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  clearButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
  emptyText: {
    marginTop: 30,
    fontSize: 18,
    color: '#999',
    textAlign: 'center',
  },
});
