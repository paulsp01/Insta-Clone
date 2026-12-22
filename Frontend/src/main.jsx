import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './features/auth/context/auth.context.jsx'
import { PostProvider } from './features/post/context/post.context.jsx';
import { CommentProvider } from './features/comment/context/comment.context.jsx'
import { FollowProvider } from './features/follow/context/follow.context.jsx'
import { SavedProvider } from './features/saved/context/save.context.jsx'
import { NotificationProvider } from './features/notification/context/notification.context.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <NotificationProvider>
      <PostProvider>
        <CommentProvider>
          <FollowProvider>
            <SavedProvider>
              <App />
            </SavedProvider>
          </FollowProvider>
        </CommentProvider>
      </PostProvider>
      </NotificationProvider>
    </AuthProvider>
  </StrictMode>
)