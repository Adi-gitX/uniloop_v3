import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Icon } from 'react-native-paper';
import { BlurView } from 'expo-blur';

const XPostCard = ({ post, onLike, onComment, onShare, onReport }) => {
    return (
        <View style={styles.container}>
            <View style={styles.leftColumn}>
                <View style={styles.avatarContainer}>
                    {post.authorAvatar ? (
                        <Image source={{ uri: post.authorAvatar }} style={styles.avatar} />
                    ) : (
                        <View style={[styles.avatar, styles.avatarPlaceholder]}>
                            <Text style={styles.avatarInitial}>
                                {post.author ? post.author.charAt(0).toUpperCase() : '?'}
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            <View style={styles.rightColumn}>
                <View style={styles.header}>
                    <View style={styles.headerText}>
                        <Text style={styles.name} numberOfLines={1}>{post.author}</Text>
                        <Text style={styles.handle} numberOfLines={1}>@{post.authorId || 'user'} · {post.time}</Text>
                    </View>
                    <TouchableOpacity onPress={() => onReport(post.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Icon source="dots-horizontal" size={20} color="#666" />
                    </TouchableOpacity>
                </View>

                <Text style={styles.content}>{post.content}</Text>

                {post.imageUrl && (
                    <View style={styles.imageContainer}>
                        <Image source={{ uri: post.imageUrl }} style={styles.postImage} />
                    </View>
                )}

                {post.tags && post.tags.length > 0 && (
                    <View style={styles.tagsContainer}>
                        {post.tags.map((tag, index) => (
                            <Text key={index} style={styles.tag}>{tag}</Text>
                        ))}
                    </View>
                )}

                <View style={styles.actions}>
                    <TouchableOpacity style={styles.actionButton} onPress={() => onComment(post.id)}>
                        <Icon source="comment-outline" size={18} color="#666" />
                        {post.comments > 0 && <Text style={styles.actionText}>{post.comments}</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={() => { }}>
                        <Icon source="repeat" size={18} color="#666" />
                        {/* Retweet count placeholder */}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={() => onLike(post.id)}>
                        <Icon
                            source={post.isLiked ? "heart" : "heart-outline"}
                            size={18}
                            color={post.isLiked ? "#F91880" : "#666"}
                        />
                        {post.likes > 0 && (
                            <Text style={[styles.actionText, post.isLiked && styles.likedText]}>
                                {post.likes}
                            </Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={() => onShare(post.id)}>
                        <Icon source="share-variant-outline" size={18} color="#666" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#EFF3F4',
        backgroundColor: '#FFFFFF',
    },
    leftColumn: {
        marginRight: 12,
    },
    rightColumn: {
        flex: 1,
    },
    avatarContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        overflow: 'hidden',
    },
    avatar: {
        width: '100%',
        height: '100%',
        borderRadius: 20,
    },
    avatarPlaceholder: {
        backgroundColor: '#E1E8ED',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarInitial: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#657786',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 4,
    },
    headerText: {
        flexDirection: 'row',
        flex: 1,
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    name: {
        fontWeight: 'bold',
        fontSize: 15,
        color: '#14171A',
        marginRight: 4,
    },
    handle: {
        color: '#657786',
        fontSize: 15,
    },
    content: {
        fontSize: 15,
        color: '#14171A',
        lineHeight: 20,
        marginBottom: 8,
    },
    imageContainer: {
        marginTop: 8,
        marginBottom: 8,
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#EFF3F4',
    },
    postImage: {
        width: '100%',
        height: 200,
        resizeMode: 'cover',
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 8,
    },
    tag: {
        color: '#1DA1F2',
        marginRight: 8,
        fontSize: 14,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 4,
        paddingRight: 24,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    actionText: {
        fontSize: 13,
        color: '#657786',
    },
    likedText: {
        color: '#F91880',
    },
});

export default XPostCard;
